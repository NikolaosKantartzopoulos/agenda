package gr.rtlan.schedule.finances.converter

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam
import gr.rtlan.schedule.finances.domain.FinancialCategory
import gr.rtlan.schedule.finances.enums.EconomicTransactionType
import spock.lang.Specification

import java.time.Instant

class CategoryDtoConverterSpec extends Specification {

    CategoryDtoConverter converter = new CategoryDtoConverterImpl()

    def "maps category entity to dto"() {
        given:
        def teamId = UUID.randomUUID()
        def categoryId = UUID.randomUUID()
        def created = Instant.parse('2026-01-01T00:00:00Z')
        def updated = Instant.parse('2026-02-01T00:00:00Z')
        def team = new AgendaApplicationTeam(teamId: teamId, teamName: 'Home')
        def entity = new FinancialCategory(
                id: categoryId,
                team: team,
                displayName: 'Groceries',
                transactionType: EconomicTransactionType.EXPENSE,
                hexColor: '#ff5733',
                createdAt: created,
                updatedAt: updated
        )

        when:
        def dto = converter.convert(entity)

        then:
        dto.id() == categoryId
        dto.teamId() == teamId
        dto.displayName() == 'Groceries'
        dto.transactionType() == EconomicTransactionType.EXPENSE
        dto.hexColor() == '#ff5733'
        dto.createdAt() == created
        dto.updatedAt() == updated
    }
}
