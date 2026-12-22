'use client';

import { ListItem, ListItemButton, ListItemText, Stack, Typography } from '@mui/material';
import ColorDot from './ColorDot';
import SubcategoryEntryChip from './SubcategoryEntryChip';
import SubcategoryRowActions from './SubcategoryRowActions';
import type { FinancialSubcategoryContextDto } from '@/lib/api/v1/finances/finances-types';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { useMeContext } from '@/contexts/me-context';
import {
    canAddBudgetEntry,
    entriesForSubcategory,
    entryAssigneeLabel,
    subcategoryBudgetEntryIds,
} from '@/app/(protected)/finances/_utils/budgetEntryRules';

export default function SubcategoryListItem({
    sub,
    onAddEntry,
    onEditEntry,
    onEdit,
    onDelete,
    onRowClick,
}: {
    sub: FinancialSubcategoryContextDto;
    onAddEntry: (subcategoryId: string, categoryId: string) => void;
    onEditEntry: (entryId: string) => void;
    onEdit: (subcategoryId: string, categoryId: string) => void;
    onDelete: (subcategoryId: string, displayName: string) => void;
    onRowClick?: () => void;
}) {
    const { entries } = useFinances();
    const { userContextData } = useMeContext();
    const teamMembers = userContextData?.currentTeam?.teamMembers ?? [];

    const subId = sub.subcategoryId;
    const catId = sub.categoryId;
    const name = sub.subcategoryDisplayName;
    const color = sub.subcategoryEffectiveHexColor || sub.subcategoryHexColor || '#ccc';

    const subEntries = entriesForSubcategory(subId, entries);
    const entryIdsFromSub = subcategoryBudgetEntryIds(sub);
    const entryIds = entryIdsFromSub.length > 0 ? entryIdsFromSub : subEntries.map((e) => e.entryId);
    const canAdd = canAddBudgetEntry(sub, subEntries, teamMembers);

    return (
        <ListItem
            disablePadding
            sx={{
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:last-child': { borderBottom: 'none' },
                mx: { xs: '2px', md: 0 },
                '& .MuiListItemSecondaryAction-root': {
                    right: { xs: '2px', md: 8 },
                },
            }}
            secondaryAction={
                <SubcategoryRowActions
                    name={name}
                    canAddEntry={canAdd}
                    entries={entryIds.map((id) => ({
                        id,
                        label: entryAssigneeLabel(
                            sub,
                            subEntries.find((entry) => entry.entryId === id),
                        ),
                    }))}
                    onAddEntry={() => onAddEntry(catId, subId)}
                    onEditEntry={onEditEntry}
                    onEditSub={() => onEdit(subId, catId)}
                    onDeleteSub={() => onDelete(subId, name)}
                />
            }
        >
            <ListItemButton
                onClick={onRowClick}
                disabled={!onRowClick}
                sx={{
                    py: 1.5,
                    px: { xs: '2px', md: 1 },
                    pr: 6,
                    ...(!onRowClick
                        ? {
                              cursor: 'default',
                              '&:hover': { bgcolor: 'transparent' },
                              '&.Mui-disabled': { opacity: 1 },
                          }
                        : {}),
                }}
            >
                <ListItemText
                    disableTypography
                    primary={
                        <Stack
                            direction="row"
                            spacing={{ xs: 0.5, md: 1 }}
                            useFlexGap
                            sx={{
                                alignItems: 'center',
                                flexWrap: { xs: 'wrap', sm: 'nowrap' },
                                justifyContent: 'space-between',
                                rowGap: 1,
                                minWidth: 0,
                                width: '100%',
                            }}
                        >
                            <ColorDot color={color} size={10} radius={2} />
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 500,
                                    minWidth: 0,
                                    flex: 1,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'normal',
                                    overflowWrap: 'anywhere',
                                }}
                            >
                                {name}
                            </Typography>
                            <SubcategoryEntryChip sub={sub} readOnly />
                        </Stack>
                    }
                />
            </ListItemButton>
        </ListItem>
    );
}
