import type { TeamId, UserId } from '../_types/targets-types';

export type TargetsListParams = {
    period?: string;
    dateFrom?: string;
};

export const targetQueryKeys = {
    all: (teamId: TeamId, userId: UserId) => ['targets', teamId, userId] as const,
    list: (teamId: TeamId, userId: UserId, params: TargetsListParams) =>
        [...targetQueryKeys.all(teamId, userId), 'list', params] as const,
    failed: (teamId: TeamId, userId: UserId) =>
        [...targetQueryKeys.all(teamId, userId), 'failed'] as const,
    completed: (teamId: TeamId, userId: UserId) =>
        [...targetQueryKeys.all(teamId, userId), 'completed'] as const,
    detail: (teamId: TeamId, userId: UserId, targetId: string) =>
        [...targetQueryKeys.all(teamId, userId), 'detail', targetId] as const,
};
