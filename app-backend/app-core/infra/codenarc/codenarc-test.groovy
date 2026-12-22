// Minimal rules for Spock specs — full codenarc.groovy targets src/main/groovy only.
ruleset {

    description '''
        CodeNarc ruleset for Spock test sources (*Spec.groovy).
        Keeps basic/import hygiene without fighting Spock conventions (def, dynamic types, mocks).
    '''

    ruleset('rulesets/basic.xml')
    ruleset('rulesets/imports.xml')
}
