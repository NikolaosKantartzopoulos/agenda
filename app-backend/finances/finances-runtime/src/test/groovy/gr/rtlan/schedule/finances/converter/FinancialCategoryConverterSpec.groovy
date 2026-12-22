package gr.rtlan.schedule.finances.converter

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam
import gr.rtlan.schedule.finances.converter.context.CreateFinancialCategoryContext
import gr.rtlan.schedule.finances.dto.CategoryCreateRequest
import gr.rtlan.schedule.finances.enums.EconomicTransactionType
import spock.lang.Specification

class FinancialCategoryConverterSpec extends Specification {

    FinancialCategoryConverter converter = new FinancialCategoryConverterImpl()

    def "create: trims display name and normalizes hex color"() {
        given:
        def team = new AgendaApplicationTeam(teamId: UUID.randomUUID(), teamName: 'Home')
        def request = new CategoryCreateRequest(
            '  Groceries  ',
            EconomicTransactionType.EXPENSE,
            'ff5733'
        )

        when:
        def entity = converter.convert(new CreateFinancialCategoryContext(team, request))

        then:
        entity.id != null
        entity.team == team
        entity.displayName == 'Groceries'
        entity.transactionType == EconomicTransactionType.EXPENSE
        entity.hexColor == '#ff5733'
    }
}
