package gr.rtlan.schedule.common.timing

import org.aspectj.lang.ProceedingJoinPoint
import org.aspectj.lang.reflect.MethodSignature
import spock.lang.Specification

class MeasureTimeAspectSpec extends Specification {

    MeasureTimeAspect aspect = new MeasureTimeAspect()

    def "measure proceeds and returns result using custom label"() {
        given:
        ProceedingJoinPoint joinPoint = Mock()
        MeasureTime annotation = Mock()

        when:
        def result = aspect.measure(joinPoint, annotation)

        then:
        (1.._) * annotation.value() >> 'finances.context.load'
        1 * joinPoint.proceed() >> 'ok'
        result == 'ok'
    }

    def "measure uses default label when value blank and logMethod false"() {
        given:
        ProceedingJoinPoint joinPoint = Mock()
        MeasureTime annotation = Mock()

        when:
        aspect.measure(joinPoint, annotation)

        then:
        1 * annotation.value() >> ''
        1 * annotation.logMethod() >> false
        1 * joinPoint.proceed() >> null
    }

    def "measure uses declaring class and method name when value blank and logMethod true"() {
        given:
        ProceedingJoinPoint joinPoint = Mock()
        MethodSignature signature = Mock()
        MeasureTime annotation = Mock()

        when:
        aspect.measure(joinPoint, annotation)

        then:
        1 * annotation.value() >> ''
        1 * annotation.logMethod() >> true
        1 * joinPoint.getSignature() >> signature
        1 * signature.getMethod() >> String.getMethod('trim')
        1 * joinPoint.proceed() >> null
    }
}
