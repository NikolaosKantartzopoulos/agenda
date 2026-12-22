/** Shared TanStack Query options for health reads — aligns with notes/calendar (5 min fresh). */
export const healthQueryOptions = {
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnMount: false,
} as const;

/** Custom from/to (non-preset) ranges — fetch only, no cross-navigation cache. */
export const healthCustomRangeQueryOptions = {
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: true,
} as const;
