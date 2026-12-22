package gr.rtlan.schedule.schedulers.calendar

import gr.rtlan.schedule.calendar.notice.CalendarScheduleChangeNotice
import org.springframework.context.annotation.AnnotationConfigApplicationContext
import org.springframework.core.env.MapPropertySource
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor
import org.springframework.transaction.TransactionDefinition
import org.springframework.transaction.event.TransactionalEventListenerFactory
import org.springframework.transaction.support.AbstractPlatformTransactionManager
import org.springframework.transaction.support.DefaultTransactionStatus
import org.springframework.transaction.support.TransactionTemplate
import spock.lang.Specification
import spock.lang.Unroll

import java.time.Instant
import java.util.concurrent.CountDownLatch
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.function.Supplier

class CalendarScheduleChangeMailListenerSpec extends Specification {

    CalendarScheduleChangeMailService mailService = Mock()
    def context = new AnnotationConfigApplicationContext()
    def transaction = new TransactionTemplate(new TestTransactionManager())
    ThreadPoolTaskExecutor emailExecutor

    def setup() {
        context.environment.propertySources.addFirst(new MapPropertySource('test', ['spring.mail.host': 'localhost']))
        context.register(CalendarEmailConfiguration)
        context.registerBean(TransactionalEventListenerFactory)
        context.registerBean('mailService', CalendarScheduleChangeMailService, { mailService } as Supplier)
        context.register(CalendarScheduleChangeMailListener)
        context.refresh()
        emailExecutor = context.getBean('calendarEmailExecutor', ThreadPoolTaskExecutor)
    }

    def cleanup() {
        context.close()
    }

    @Unroll
    def 'commit returns while email is still blocked: created=#created'() {
        given:
        def notice = notice(created)
        def sending = new CountDownLatch(1)
        def releaseMail = new CountDownLatch(1)
        def requestExecutor = Executors.newSingleThreadExecutor()
        def requestThread = null
        def mailThread = null
        mailService.send(notice) >> {
            mailThread = Thread.currentThread()
            sending.countDown()
            assert releaseMail.await(5, TimeUnit.SECONDS)
        }

        when:
        def response = requestExecutor.submit({
            requestThread = Thread.currentThread()
            transaction.executeWithoutResult {
                context.publishEvent(notice)
                assert sending.count == 1
            }
            'saved'
        } as java.util.concurrent.Callable)

        then:
        response.get(3, TimeUnit.SECONDS) == 'saved'
        sending.await(3, TimeUnit.SECONDS)
        mailThread != requestThread
        mailThread.name.startsWith('calendar-email-')
        releaseMail.count == 1

        cleanup:
        releaseMail.countDown()
        requestExecutor.shutdownNow()

        where:
        created << [true, false]
    }

    @Unroll
    def 'rollback never sends email: created=#created'() {
        when:
        transaction.executeWithoutResult { status ->
            context.publishEvent(notice(created))
            status.setRollbackOnly()
        }

        then:
        emailExecutor.threadPoolExecutor.taskCount == 0
        0 * mailService.send(_)

        where:
        created << [true, false]
    }

    def 'full queue drops mail without failing the committed request or running mail inline'() {
        given:
        def workersStarted = new CountDownLatch(2)
        def releaseWorkers = new CountDownLatch(1)
        2.times {
            emailExecutor.execute {
                workersStarted.countDown()
                assert releaseWorkers.await(5, TimeUnit.SECONDS)
            }
        }
        assert workersStarted.await(3, TimeUnit.SECONDS)
        100.times { emailExecutor.execute {} }

        when:
        transaction.executeWithoutResult { context.publishEvent(notice(true)) }

        then:
        noExceptionThrown()
        emailExecutor.threadPoolExecutor.queue.size() == 100
        0 * mailService.send(_)

        cleanup:
        releaseWorkers.countDown()
    }

    def 'mail failure is contained in the worker'() {
        given:
        def failedNotice = notice(true)
        def nextNotice = notice(false)
        def completed = new CountDownLatch(1)
        // A single worker makes the second send prove that the first task completed.
        emailExecutor.corePoolSize = 1
        emailExecutor.maxPoolSize = 1
        mailService.send(failedNotice) >> { throw new IllegalStateException('SMTP unavailable') }
        mailService.send(nextNotice) >> { completed.countDown() }

        when:
        transaction.executeWithoutResult { context.publishEvent(failedNotice) }
        transaction.executeWithoutResult { context.publishEvent(nextNotice) }

        then:
        noExceptionThrown()
        completed.await(3, TimeUnit.SECONDS)
    }

    private static CalendarScheduleChangeNotice notice(boolean created) {
        new CalendarScheduleChangeNotice(UUID.randomUUID(), UUID.randomUUID(), 'Event', null, 'actor',
            null, null, Instant.parse('2026-11-18T10:00:00Z'), null, created)
    }

    private static class TestTransactionManager extends AbstractPlatformTransactionManager {
        @Override
        protected Object doGetTransaction() { new Object() }

        @Override
        protected void doBegin(Object transaction, TransactionDefinition definition) { }

        @Override
        protected void doCommit(DefaultTransactionStatus status) { }

        @Override
        protected void doRollback(DefaultTransactionStatus status) { }
    }
}
