'use client';
import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box, Chip, Drawer, FormControl, InputLabel, MenuItem, Select,
    Stack, TextField, Button, Divider, Typography
} from '@mui/material';
import { FiltersState } from './types';

type Props = {
    /** Drawer on small screens; persistent column on desktop. */
    variant?: 'drawer' | 'sidebar';
    open?: boolean;
    onClose?: () => void;

    // state + setters (caller owns URL syncing)
    filters: FiltersState;
    setFilters: (updater: (prev: FiltersState) => FiltersState) => void;

    // filter option sources (passed in)
    categories: Array<{ id: string; displayName: string }>;
    subcategories: Array<{ id: string; displayName: string }>;
    entriesOfSelected: Array<{ id: string; username: string | null; label: string }>;
    teamMembers: Array<{ username: string; displayName?: string | null }>;

    // coloring + labels
    colorForCategory: (id: string | null | undefined) => string;
    colorForSubcategory: (id: string | null | undefined) => string;
    colorForUser: (user2: string | null | undefined) => string;
    resolveUsername: (user3: string | null | undefined) => string | null | undefined;
    // display helpers
    catName: (id?: string | null) => string;
    subName: (id?: string | null) => string;
};

export default function TxFiltersDrawer({
                                            variant = 'drawer', open = false, onClose, filters, setFilters,
                                            categories, subcategories, entriesOfSelected, teamMembers,
                                            colorForCategory, colorForSubcategory, colorForUser, resolveUsername,
                                            catName, subName
                                        }: Props) {
    const set = <K extends keyof FiltersState>(k: K) =>
        (v: string) => setFilters(prev => ({ ...prev, [k]: v }));

    const disabledSub = !filters.categoryId;
    const disabledEntry = !filters.subcategoryId;
    const sidebar = variant === 'sidebar';
    const id = (name: string) => (sidebar ? `sidebar-${name}` : name);

    const resetAll = () => {
        setFilters(() => ({
            dateFrom: '',
            dateTo: '',
            categoryId: '',
            subcategoryId: '',
            budgetEntryId: '',
            username: '',
            amountFrom: '',
            amountTo: '',
            q: '',        // clear search too; remove if you want to keep it
            sortBy: '',
            sortDir: '',
            type: ''
        }));
    };

    const panel = (
        <>
            {/* Scrollable filter content */}
            <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                {sidebar && (
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, px: 2, pt: 2 }}>

                        {tr("Filters")}
                    </Typography>
                )}
                <Stack
                    direction="row"
                    sx={{
                        flexWrap: "wrap",
                        gap: 1,
                        alignItems: "flex-start",
                        maxWidth: sidebar ? 'none' : 420,
                        p: 2,
                        pt: sidebar ? 1.5 : 3
                    }}>
                    <DateTimeField
                        label={tr("Date from")}
                        type="date"
                        value={filters.dateFrom}
                        onValueChange={set('dateFrom')}
                        sx={{ flex: '1 1 200px', minWidth: sidebar ? 0 : 200, width: sidebar ? '100%' : undefined }}
                    />
                    <DateTimeField
                        label={tr("Date to")}
                        type="date"
                        value={filters.dateTo}
                        onValueChange={set('dateTo')}
                        sx={{ flex: '1 1 200px', minWidth: sidebar ? 0 : 200, width: sidebar ? '100%' : undefined }}
                    />

                    <FormControl sx={{ flex: '1 1 260px', minWidth: sidebar ? 0 : 240, width: sidebar ? '100%' : undefined }}>
                        <InputLabel id={id('cat-label')}>{tr("Category")}</InputLabel>
                        <Select
                            labelId={id('cat-label')}
                            label={tr("Category")}
                            value={filters.categoryId}
                            onChange={(e) => set('categoryId')(e.target.value)}
                            renderValue={(v) => (v ? catName(v) : '—')}
                        >
                            <MenuItem value=""><em>{tr("All")}</em></MenuItem>
                            {categories.map((c) => (
                                <MenuItem key={c.id} value={c.id}>
                                    <Stack
                                        direction="row"
                                        sx={{
                                            gap: 1,
                                            alignItems: "center"
                                        }}>
                                        <Chip size="small" sx={{ bgcolor: `${colorForCategory(c.id)}22` }} />
                                        <span>{c.displayName}</span>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl sx={{ flex: '1 1 260px', minWidth: sidebar ? 0 : 240, width: sidebar ? '100%' : undefined }} disabled={disabledSub}>
                        <InputLabel id={id('subcat-label')}>{tr("Subcategory")}</InputLabel>
                        <Select
                            labelId={id('subcat-label')}
                            label={tr("Subcategory")}
                            value={filters.subcategoryId}
                            onChange={(e) => set('subcategoryId')(e.target.value)}
                            renderValue={(v) => (v ? subName(v) : '—')}
                        >
                            <MenuItem value=""><em>{tr("All")}</em></MenuItem>
                            {subcategories.map((s) => (
                                <MenuItem key={s.id} value={s.id}>
                                    <Stack
                                        direction="row"
                                        sx={{
                                            gap: 1,
                                            alignItems: "center"
                                        }}>
                                        <Chip size="small" sx={{ bgcolor: `${colorForSubcategory(s.id)}22` }} />
                                        <span>{s.displayName}</span>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl sx={{ flex: '1 1 260px', minWidth: sidebar ? 0 : 240, width: sidebar ? '100%' : undefined }} disabled={disabledEntry}>
                        <InputLabel id={id('entry-label')}>{tr("Entry")}</InputLabel>
                        <Select
                            labelId={id('entry-label')}
                            label={tr("Entry")}
                            value={filters.budgetEntryId}
                            onChange={(e) => set('budgetEntryId')(e.target.value)}
                            renderValue={(selectedId) => {
                                if (!selectedId) return '—';
                                const entry = entriesOfSelected.find(e => e.id === selectedId);
                                if (!entry) return String(selectedId);
                                const label = entry.label;
                                return (
                                    <Stack
                                        direction="row"
                                        sx={{
                                            gap: 1,
                                            alignItems: "center"
                                        }}>
                                        <Chip size="small" sx={{ bgcolor: `${colorForUser(entry.username ?? null)}22` }} />
                                        <span>{label}</span>
                                    </Stack>
                                );
                            }}
                        >
                            <MenuItem value=""><em>{tr("All")}</em></MenuItem>
                            {entriesOfSelected.map((e) => {
                                const label = e.label;
                                return (
                                    <MenuItem key={e.id} value={e.id}>
                                        <Stack
                                            direction="row"
                                            sx={{
                                                gap: 1,
                                                alignItems: "center"
                                            }}>
                                            <Chip size="small" sx={{ bgcolor: `${colorForUser(e.username ?? null)}22` }} />
                                            <span>{label}</span>
                                        </Stack>
                                    </MenuItem>
                                );
                            })}
                        </Select>
                    </FormControl>

                    <FormControl sx={{ flex: '1 1 240px', minWidth: sidebar ? 0 : 220, width: sidebar ? '100%' : undefined }}>
                        <InputLabel id={id('user-label')}>{tr("Username")}</InputLabel>
                        <Select
                            labelId={id('user-label')}
                            label={tr("Username")}
                            value={filters.username}
                            onChange={(e) => set('username')(e.target.value)}
                            renderValue={(v) => (v ? (resolveUsername(v) ?? v) : '—')}
                        >
                            <MenuItem value=""><em>{tr("All")}</em></MenuItem>
                            {teamMembers.map((m: any) => (
                                <MenuItem key={m.username} value={m.username}>
                                    <Stack
                                        direction="row"
                                        sx={{
                                            gap: 1,
                                            alignItems: "center"
                                        }}>
                                        <Chip size="small" sx={{ bgcolor: `${colorForUser(m.username)}22` }} />
                                        <span>{m.displayName || m.username}</span>
                                    </Stack>
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <TextField
                        label={tr("Amount from")}
                        type="number"
                        value={filters.amountFrom}
                        onChange={(e) => set('amountFrom')(e.target.value)}
                        sx={{ flex: '1 1 160px', minWidth: sidebar ? 0 : 160, width: sidebar ? '100%' : undefined }}
                        slotProps={{
                            htmlInput: { step: '0.01' }
                        }}
                    />
                    <TextField
                        label={tr("Amount to")}
                        type="number"
                        value={filters.amountTo}
                        onChange={(e) => set('amountTo')(e.target.value)}
                        sx={{ flex: '1 1 160px', minWidth: sidebar ? 0 : 160, width: sidebar ? '100%' : undefined }}
                        slotProps={{
                            htmlInput: { step: '0.01' }
                        }}
                    />

                    {/* If you ever enable type filtering, re-add this block */}
                    {/*<FormControl sx={{ flex: '1 1 180px', minWidth: 160 }}>
                        <InputLabel id="type-label">Type</InputLabel>
                        <Select
                            labelId="type-label"
                            label="Type"
                            value={filters.type}
                            onChange={(e) => set('type')(e.target.value)}
                        >
                            <MenuItem value=""><em>All</em></MenuItem>
                            <MenuItem value="INCOME">Income</MenuItem>
                            <MenuItem value="EXPENSE">Expense</MenuItem>
                        </Select>
                    </FormControl>*/}
                </Stack>
            </Box>
            {/* Bottom actions */}
            <Divider />
            <Box sx={{ p: 2, flexShrink: 0 }}>
                <Stack
                    direction="row"
                    spacing={2}
                    sx={{
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Button
                        variant="contained"
                        color="secondary"
                        onClick={resetAll}
                        fullWidth={sidebar}
                    >

                        {tr("Reset Filters")}
                    </Button>
                    {!sidebar && (
                        <Button variant="outlined" color="inherit" onClick={onClose}>

                            {tr("Close")}
                        </Button>
                    )}
                </Stack>
            </Box>
        </>
    );

    if (sidebar) {
        return (
            <Box
                component="aside"
                aria-label={tr("Filters")}
                sx={{
                    display: { xs: 'none', md: 'flex' },
                    flexDirection: 'column',
                    width: '100%',
                    position: 'sticky',
                    top: 72,
                    maxHeight: 'calc(100dvh - 88px)',
                    overflow: 'hidden',
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    bgcolor: 'background.paper',
                }}
            >
                {panel}
            </Box>
        );
    }

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: {
                        width: { xs: '100%', sm: 420 },
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }
            }}
        >
            {panel}
        </Drawer>
    );
}
