// codenarc.groovy
ruleset {

    description '''
        CodeNarc ruleset for Spring Boot + Groovy/Spock projects.
        Enforces clean code while being lenient in test sources.
    '''

    // Basic & formatting rules

    ruleset('rulesets/basic.xml')
    ruleset('rulesets/braces.xml')
    ruleset('rulesets/convention.xml') {
        'NoDef' {
            doNotApplyToFilesMatching = /.*Spec\.groovy/
        }
    }
    ruleset('rulesets/dry.xml')
    ruleset('rulesets/exceptions.xml')
    ruleset('rulesets/imports.xml')
    ruleset('rulesets/logging.xml')
    ruleset('rulesets/naming.xml') {
        // Relax naming for Spock specs
        'ClassName' {
            doNotApplyToFilesMatching = /.*Spec\.groovy/
        }
        'MethodName' {
            doNotApplyToFilesMatching = /.*Spec\.groovy/
        }
    }
    ruleset('rulesets/unnecessary.xml')

    // Design & complexity rules

    ruleset('rulesets/design.xml') {
        'Instanceof' {
            doNotApplyToFilesMatching = /.*Spec\.groovy/
        }
    }
    ruleset('rulesets/groovyism.xml')
    ruleset('rulesets/size.xml') {
        // Larger methods allowed in tests
        'MethodSize' {
            maxLines = 100
            doNotApplyToFilesMatching = /.*Spec\.groovy/
        }
    }

    // Security

    ruleset('rulesets/security.xml') {
        // Sometimes acceptable in local dev scripts
        'InsecureRandom' {
            doNotApplyToFilesMatching = /.*Spec\.groovy/
        }
    }
}
