package gr.rtlan.schedule.info.validator

import gr.rtlan.schedule.info.api.errors.InfoErrorCode
import gr.rtlan.schedule.info.api.errors.InfoException
import gr.rtlan.schedule.info.repo.FruitsAndVegetablesSeasonRepository
import spock.lang.Specification

class UniqueInfoSeasonEntryValidatorSpec extends Specification {

    FruitsAndVegetablesSeasonRepository repository = Mock()
    UniqueInfoSeasonEntryValidator validator = new UniqueInfoSeasonEntryValidator(repository)

    def "passes when name is not taken"() {
        when:
        validator.validate('tomato')

        then:
        1 * repository.existsById('tomato') >> false
        noExceptionThrown()
    }

    def "rejects duplicate name"() {
        when:
        validator.validate('tomato')

        then:
        1 * repository.existsById('tomato') >> true
        InfoException ex = thrown()
        ex.code == InfoErrorCode.INFO_ENTRY_ALREADY_EXISTS
    }
}
