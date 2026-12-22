package gr.rtlan.schedule.common.enums

import spock.lang.Specification

class CommonEnumsSpec extends Specification {

    def "membership statuses are defined"() {
        expect:
        MembershipStatus.values() as List == [
            MembershipStatus.INVITED,
            MembershipStatus.ACTIVE,
            MembershipStatus.DECLINED,
            MembershipStatus.REMOVED,
        ]
    }

    def "team roles are defined"() {
        expect:
        TeamRole.values() as List == [TeamRole.TEAM_ROLE_USER, TeamRole.TEAM_ROLE_ADMIN]
    }
}
