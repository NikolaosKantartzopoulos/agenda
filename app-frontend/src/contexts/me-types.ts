export type TeamRole = 'TEAM_ROLE_USER' | 'TEAM_ROLE_ADMIN';
export type MembershipStatus = 'INVITED' | 'ACTIVE' | 'DECLINED' | 'REMOVED';

export type TeamPublicInfoDto = {
    teamId: string;
    teamName: string;
    role: TeamRole;
    status: MembershipStatus;
};

export type CurrentUserDto = {
    username: string;
    displayName: string;
    email: string;
    timezone: string;
    fitnessActive: boolean;
    primaryColorHex: string;
    secondaryColorHex: string;
    teams: TeamPublicInfoDto[];
};

export type TeamMemberDto = {
    username: string;
    displayName: string;
    email: string;
    timezone: string;
    fitnessActive: boolean;
    role: TeamRole;
    status: MembershipStatus;
    primaryColorHex: string;
    secondaryColorHex: string;
};

export type CurrentTeamDto = {
    teamId: string;
    teamName: string;
    currentUserRole: TeamRole;
    teamMembers: TeamMemberDto[];
};

export type MeContextDto = {
    currentUser: CurrentUserDto;
    currentTeam: CurrentTeamDto | null;
};
