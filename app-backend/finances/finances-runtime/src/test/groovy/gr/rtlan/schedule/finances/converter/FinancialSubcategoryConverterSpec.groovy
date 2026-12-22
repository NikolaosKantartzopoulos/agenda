package gr.rtlan.schedule.finances.converter

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.finances.converter.context.CreateFinancialSubcategoryContext
import gr.rtlan.schedule.finances.domain.FinancialCategory
import gr.rtlan.schedule.finances.dto.SubcategoryCreateRequest
import gr.rtlan.schedule.finances.enums.EconomicTransactionType
import spock.lang.Specification

class FinancialSubcategoryConverterSpec extends Specification {

    FinancialSubcategoryConverter converter = new FinancialSubcategoryConverterImpl()

    def "create: trims display name and normalizes hex color"() {
        given:
        def team = new AgendaApplicationTeam(teamId: UUID.randomUUID(), teamName: 'Home')
        def category = new FinancialCategory(
                id: UUID.randomUUID(),
                team: team,
                displayName: 'Transport',
                transactionType: EconomicTransactionType.EXPENSE
        )
        def owner = new AgendaApplicationUser(username: 'alice')
        def request = new SubcategoryCreateRequest('  Fuel  ', 'aabbcc', 'alice')

        when:
        def entity = converter.convert(new CreateFinancialSubcategoryContext(team, category, request, owner))

        then:
        entity.id != null
        entity.team == team
        entity.category == category
        entity.owner == owner
        entity.displayName == 'Fuel'
        entity.hexColor == '#aabbcc'
    }

    def "create: leaves hex color null when request omits it"() {
        given:
        def team = new AgendaApplicationTeam(teamId: UUID.randomUUID(), teamName: 'Home')
        def category = new FinancialCategory(
                id: UUID.randomUUID(),
                team: team,
                displayName: 'Food',
                transactionType: EconomicTransactionType.EXPENSE
        )
        def request = new SubcategoryCreateRequest('Groceries', null, null)

        when:
        def entity = converter.convert(new CreateFinancialSubcategoryContext(team, category, request, null))

        then:
        entity.displayName == 'Groceries'
        entity.hexColor == null
    }
}
