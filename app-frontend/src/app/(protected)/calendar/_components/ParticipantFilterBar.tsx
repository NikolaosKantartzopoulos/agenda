'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Button, Stack } from '@mui/material';

import { useMeContext } from '@/contexts/me-context';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';

export type ParticipantFilter = 'All' | string;

const filterScrollSx = {
    overflowX: 'auto' as const,
    minWidth: 0,
    width: '100%',
    '&::-webkit-scrollbar': { display: 'none' },
    msOverflowStyle: 'none' as const,
    scrollbarWidth: 'none' as const,
};

type Props = {
    value: ParticipantFilter;
    onChange: (value: ParticipantFilter) => void;
    wrap?: boolean;
    justifyContent?:
        | React.CSSProperties['justifyContent']
        | { xs?: React.CSSProperties['justifyContent']; sm?: React.CSSProperties['justifyContent'] };
};

export default function ParticipantFilterBar({
    value,
    onChange,
    wrap = false,
    justifyContent = { xs: 'space-between', sm: 'flex-end' },
}: Props) {
    const { userContextData } = useMeContext();
    const { colorForUser } = useTeamUserColors();
    const members = userContextData?.currentTeam?.teamMembers ?? [];

    if (members.length === 0) return null;

    return (
        <Box sx={wrap ? undefined : filterScrollSx}>
            <Stack
                direction="row"
                spacing={1}
                useFlexGap={wrap}
                sx={{
                    flexWrap: wrap ? 'wrap' : 'nowrap',
                    alignItems: 'center',
                    justifyContent: wrap ? 'flex-start' : justifyContent,
                    width: wrap ? '100%' : 'max-content',
                    minWidth: wrap ? 0 : '100%',
                }}
            >
                {members.map((m) => {
                    const selected = value === m.username;
                    const userColor = colorForUser(m.username);

                    return (
                        <Button
                            key={m.username}
                            size="small"
                            variant={selected ? 'contained' : 'outlined'}
                            onClick={() => onChange(m.username)}
                            sx={{
                                flexShrink: 0,
                                textTransform: 'none',
                                borderColor: userColor,
                                backgroundColor: selected ? userColor : 'transparent',
                                color: selected ? '#fff' : 'inherit',
                                '&:hover': {
                                    backgroundColor: selected ? userColor : 'action.hover',
                                    borderColor: userColor,
                                },
                            }}
                        >
                            {m.displayName ?? m.username}
                        </Button>
                    );
                })}
                <Button
                    size="small"
                    variant={value === "All" ? 'contained' : 'outlined'}
                    onClick={() => onChange('All')}
                    sx={{ flexShrink: 0 }}
                >

                    {tr("All")}
                </Button>
            </Stack>
        </Box>
    );
}
