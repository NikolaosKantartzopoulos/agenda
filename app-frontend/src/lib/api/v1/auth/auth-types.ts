
export type LoginRequestDto = {
    username: string;
    password: string;
};

export type SignupRequestDto = {
    username: string;
    password: string;
    displayName?: string | null;
    email?: string | null;
    timezone: string;
};

export type UserPublicInfoDto = {
    displayName?: string | null;
    timezone?: string | null;
    fitnessActive?: boolean | null;
    primaryColorHex?: string | null;
    secondaryColorHex?: string | null;
};

export type CreateTeamRequest = {
    teamName: string;
};

export type InviteRequest = {
    username: string;
    role: 'TEAM_ROLE_USER' | 'TEAM_ROLE_ADMIN';
    note?: string | null;
};

export type SetActiveTeamRequest = {
    teamId: string;
};

export type UpdateRoleRequest = {
    role: 'TEAM_ROLE_USER' | 'TEAM_ROLE_ADMIN';
};

export type UpdateTeamNameRequest = {
    teamName: string;
};
