'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Chip, Menu, MenuItem, Stack, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import useFinancesUi from '@/app/(protected)/finances/_hooks/useFinancesUi';
import type { FinancialSubcategoryContextDto } from '@/lib/api/v1/finances/finances-types';
import {
    canAddBudgetEntry,
    entriesForSubcategory,
    entryAssigneeLabel,
    entryAssigneeUsername,
    entryChipLabel,
    subcategoryBudgetEntryCount,
    subcategoryBudgetEntryIds,
} from '@/app/(protected)/finances/_utils/budgetEntryRules';

type Props = {
    sub: FinancialSubcategoryContextDto;
    readOnly?: boolean;
    onEditEntry?: (entryId: string) => void;
    onAddEntry?: () => void;
    onClick?: (event: React.MouseEvent) => void;
};

const MAX_VISIBLE_CHIPS = 2;

const chipDenseSx = {
    textTransform: 'none' as const,
    height: 22,
    maxWidth: '100%',
    mx: '2px',
    '& .MuiChip-label': {
        px: '6px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
};

function EntryChip({
    sub,
    entryId,
    onEdit,
    readOnly,
}: {
    sub: FinancialSubcategoryContextDto;
    entryId: string;
    onEdit?: (entryId: string) => void;
    readOnly?: boolean;
}) {
    const { entryById } = useFinances();
    const { userContextData } = useMeContext();
    const { colorForUser } = useFinancesUi();
    const teamMembers = userContextData?.currentTeam?.teamMembers ?? [];
    const linkedEntry = entryById[entryId];

    const label = entryChipLabel(sub, linkedEntry);
    const username = entryAssigneeUsername(sub, linkedEntry, teamMembers);
    const userColor =
        (username ? colorForUser(username) : null) ??
        linkedEntry?.budgetEntryTiedUserHexColor ??
        sub.subcategoryTiedUserHexColor ??
        colorForUser(null);

    return (
        <Chip
            size="small"
            variant="filled"
            label={label}
            onClick={
                readOnly
                    ? undefined
                    : (e) => {
                          e.stopPropagation();
                          onEdit?.(entryId);
                      }
            }
            sx={{
                ...chipDenseSx,
                color: '#fff',
                backgroundColor: userColor,
                borderColor: userColor,
            }}
        />
    );
}

/** Entry pills for a subcategory — one chip per assignee, overflow menu when many. */
export default function SubcategoryEntryChip({
    sub,
    onEditEntry,
    onAddEntry,
    onClick,
    readOnly = false,
}: Props) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const { entries } = useFinances();
    const { userContextData } = useMeContext();
    const { colorForUser } = useFinancesUi();
    const teamMembers = userContextData?.currentTeam?.teamMembers ?? [];

    const subEntries = entriesForSubcategory(sub.subcategoryId, entries);
    const entryIdsFromSub = subcategoryBudgetEntryIds(sub);
    const entryIds = entryIdsFromSub.length > 0 ? entryIdsFromSub : subEntries.map((e) => e.entryId);
    const count = entryIds.length || subcategoryBudgetEntryCount(sub);
    const canAdd = canAddBudgetEntry(sub, subEntries, teamMembers);
    const hasEntry = count > 0;

    const [menuAnchor, setMenuAnchor] = React.useState<null | HTMLElement>(null);
    const menuOpen = Boolean(menuAnchor);

    const visibleIds = entryIds.slice(0, MAX_VISIBLE_CHIPS);
    const overflowIds = entryIds.slice(MAX_VISIBLE_CHIPS);
    const overflowCount = overflowIds.length;

    if (!hasEntry) {
        const label = entryChipLabel(sub, null);
        const username = entryAssigneeUsername(sub, null, teamMembers);
        const userColor =
            (username ? colorForUser(username) : null) ??
            sub.subcategoryTiedUserHexColor ??
            colorForUser(null);

        return (
            <Chip
                size="small"
                variant="outlined"
                label={readOnly ? tr('No budget entry') : label}
                onClick={
                    readOnly
                        ? undefined
                        : (e) => {
                              e.stopPropagation();
                              onClick?.(e);
                              onAddEntry?.();
                          }
                }
                sx={{
                    ...chipDenseSx,
                    borderColor: userColor,
                    color: userColor,
                    backgroundColor: 'transparent',
                    flexShrink: 0,
                }}
            />
        );
    }

    return (
        <>
            <Stack
                direction="row"
                spacing={0}
                useFlexGap
                sx={{
                    alignItems: 'center',
                    flexWrap: 'nowrap',
                    flexShrink: 0,
                    minWidth: 0,
                    maxWidth: '100%',
                }}
            >
                {visibleIds.map((id) => (
                    <EntryChip key={id} sub={sub} entryId={id} onEdit={onEditEntry} readOnly={readOnly} />
                ))}
                {overflowCount > 0 && (
                    <Chip
                        size="small"
                        variant="outlined"
                        label={`+${overflowCount}`}
                        onClick={
                            readOnly
                                ? undefined
                                : (e) => {
                                      e.stopPropagation();
                                      setMenuAnchor(e.currentTarget);
                                  }
                        }
                        sx={chipDenseSx}
                    />
                )}
                {!readOnly && canAdd && (
                    <Chip
                        size="small"
                        variant="outlined"
                        label={isDesktop ? tr('+ Add') : '+'}
                        onClick={(e) => {
                            e.stopPropagation();
                            onAddEntry?.();
                        }}
                        sx={chipDenseSx}
                    />
                )}
            </Stack>
            <Menu
                anchorEl={menuAnchor}
                open={menuOpen}
                onClose={() => setMenuAnchor(null)}
                onClick={(e) => e.stopPropagation()}
            >
                {entryIds.map((id) => {
                    const linked = subEntries.find((e) => e.entryId === id);
                    const label = entryAssigneeLabel(sub, linked);
                    return (
                        <MenuItem
                            key={id}
                            onClick={() => {
                                setMenuAnchor(null);
                                onEditEntry?.(id);
                            }}
                        >
                            {label}
                        </MenuItem>
                    );
                })}
                {!readOnly && canAdd && (
                    <MenuItem
                        onClick={() => {
                            setMenuAnchor(null);
                            onAddEntry?.();
                        }}
                    >
                        {tr('Add entry…')}
                    </MenuItem>
                )}
            </Menu>
        </>
    );
}
