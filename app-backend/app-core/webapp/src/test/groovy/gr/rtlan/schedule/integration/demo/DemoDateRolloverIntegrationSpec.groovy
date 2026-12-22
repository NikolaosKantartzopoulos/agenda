package gr.rtlan.schedule.integration.demo

import gr.rtlan.schedule.admin.service.BusinessDateShiftService
import gr.rtlan.schedule.integration.IntegrationSpec
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.test.context.TestPropertySource
import org.springframework.transaction.annotation.Transactional

import java.time.LocalDate

@TestPropertySource(properties = 'app.demo.enabled=true')
@Transactional
class DemoDateRolloverIntegrationSpec extends IntegrationSpec {

    @Autowired
    BusinessDateShiftService dateShiftService

    @Autowired
    JdbcTemplate jdbcTemplate

    def 'advances the sample dates once for the scheduled day'() {
        given:
        def date = LocalDate.of(2026, 12, 17)
        jdbcTemplate.update('''
            INSERT INTO fruits_and_vegetables_seasons
                (name, name_gr, season_start_date, season_end_date, type)
            VALUES ('Synthetic item', 'Synthetic item', '2026-12-17T12:00:00Z', '2026-12-20T12:00:00Z', 'Fruit')
        ''')

        when:
        def first = dateShiftService.advanceOneDay(date)
        def retry = dateShiftService.advanceOneDay(date)

        then:
        first.present
        retry.empty
        jdbcTemplate.queryForObject('''
            SELECT (season_start_date AT TIME ZONE 'UTC')::date::text
            FROM fruits_and_vegetables_seasons
            WHERE name = 'Synthetic item'
        ''', String) == '2026-12-18'
    }
}
