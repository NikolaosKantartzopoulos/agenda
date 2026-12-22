'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert, Badge, Box, Card, CardContent, Chip, Divider, Fab,
    IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Tooltip, Typography, Pagination,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import FilterAltOffOutlinedIcon from '@mui/icons-material/FilterAltOffOutlined';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SettingsIcon from '@mui/icons-material/Settings';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useParams } from 'next/navigation';
import TxTable from '../../_components/TxTable';
import TxFiltersDrawer from '../../_components/TxFiltersDrawer';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import TxSummary from '@/app/(protected)/finances/transactions/_components/TxSummary';
import Collapse from '@mui/material/Collapse';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';
import { useTxAllPage, type TxKind } from './_hooks/useTxAllPage';
import TxAllHeader from './_components/TxAllHeader';
import TxBulkDeleteDialog from './_components/TxBulkDeleteDialog';
import TxBulkEditDialog from './_components/TxBulkEditDialog';
import { useMeContext } from '@/contexts/me-context';

export default function TxAllPage() {
    const translate = useT();
    const params = useParams<{ kind: TxKind }>();
    const kind = (params?.kind as TxKind) || 'ongoing';
    const pageSearchRef = usePageSearchInputRef();
    const vm = useTxAllPage(kind);
    const { activeTeamId } = useMeContext();
    const [editSelection, setEditSelection] = React.useState<{ teamId: string; ids: string[] } | null>(null);
    const [actionsAnchorEl, setActionsAnchorEl] = React.useState<HTMLElement | null>(null);
    const actionsOpen = Boolean(actionsAnchorEl);
    const closeActionsMenu = () => setActionsAnchorEl(null);
    const firstRow = vm.sorted[0];
    const commonEntry = firstRow && vm.sorted.every((row) =>
        row.budgetEntryId === firstRow.budgetEntryId &&
        vm.getEntryLabel(row) === vm.getEntryLabel(firstRow)
    ) ? firstRow : undefined;
    const displayedEntry = vm.filters.budgetEntryId
        ? vm.rows.find((row) => row.budgetEntryId === vm.filters.budgetEntryId) ?? {
            id: '', transactionDate: '', amount: 0, budgetEntryId: vm.filters.budgetEntryId,
        }
        : commonEntry;
    const firstType = firstRow ? vm.getEffectiveType(firstRow) : undefined;
    const commonType = firstType && vm.sorted.every((row) => vm.getEffectiveType(row) === firstType)
        ? firstType : undefined;
    const displayedType = vm.filters.type || commonType;
    const toggleEntry = () => vm.setFilters((prev) => ({
        ...prev,
        budgetEntryId: prev.budgetEntryId ? '' : displayedEntry?.budgetEntryId ?? '',
    }));
    const toggleType = () => vm.setFilters((prev) => ({
        ...prev, type: prev.type ? '' : displayedType ?? '',
    }));

    if (vm.loading) {
        return <LoadingSpinner centered />;
    }

    if (vm.error) {
        return (
            <Box
                sx={{
                    maxWidth: 960,
                    mx: "auto",
                    p: 2
                }}>
                <Alert severity="error">{vm.error}</Alert>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                maxWidth: { xs: 1100, md: '100%' },
                mx: "auto",
                px: { xs: 1, sm: 2 },
                py: 2,
                display: "grid",
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 320px' },
                gap: { xs: 1, md: 2 },
                alignItems: 'start',
            }}>
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: 1,
                    minWidth: 0,
                }}>
            <TxAllHeader
                kind={vm.kind}
                isDesktop={vm.isDesktop}
                showSummary={vm.showSummary}
                setShowSummary={vm.setShowSummary}
                filters={vm.filters}
                rangeLabel={vm.rangeLabel}
                toDateOnly={vm.toDateOnly}
                onApplyDatePreset={vm.applyDatePreset}
                listedCount={vm.sorted.length}
                llmNotice={vm.llmNotice}
                onCopyForLlm={() => { void vm.copyListedForLlm(); }}
                onDownloadForLlm={vm.downloadListedForLlm}
            />
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) auto',
                    alignItems: 'center',
                    gap: 1,
                    mt: 1,
                    mb: 0.5,
                }}
            >
                <SearchField
                    fullWidth
                    label={translate('common.search')}
                    placeholder={translate('common.search')}
                    value={vm.searchTerm}
                    onValueChange={vm.setSearchTerm}
                    size="small"
                    inputRef={pageSearchRef}
                />
                <Tooltip title={tr("Transaction actions")}>
                    <IconButton
                        size="small"
                        aria-label={tr("Transaction actions")}
                        aria-haspopup="menu"
                        aria-expanded={actionsOpen ? 'true' : undefined}
                        aria-controls={actionsOpen ? 'transaction-actions-menu' : undefined}
                        onClick={(event) => setActionsAnchorEl(event.currentTarget)}
                        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
                    >
                        <SettingsIcon />
                    </IconButton>
                </Tooltip>
                <Menu
                    id="transaction-actions-menu"
                    anchorEl={actionsAnchorEl}
                    open={actionsOpen}
                    onClose={closeActionsMenu}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem
                        onClick={() => {
                            closeActionsMenu();
                            vm.clearFilters();
                        }}
                    >
                        <ListItemIcon>
                            <FilterAltOffOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>{tr("Clear")}</ListItemText>
                    </MenuItem>
                    <MenuItem
                        disabled={!activeTeamId || vm.isFetching || vm.sorted.length === 0}
                        onClick={() => {
                            closeActionsMenu();
                            if (activeTeamId) {
                                setEditSelection({ teamId: activeTeamId, ids: vm.sorted.map((row) => row.id) });
                            }
                        }}
                    >
                        <ListItemIcon>
                            <EditOutlinedIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>{tr("Mass edit")}</ListItemText>
                    </MenuItem>
                    <MenuItem
                        disabled={vm.sorted.length === 0}
                        onClick={() => {
                            closeActionsMenu();
                            vm.openBulk();
                        }}
                    >
                        <ListItemIcon>
                            <DeleteSweepOutlinedIcon fontSize="small" color="error" />
                        </ListItemIcon>
                        <ListItemText>{tr("Delete all")}</ListItemText>
                    </MenuItem>
                </Menu>
            </Box>

            <Collapse in={vm.showSummary} unmountOnExit>
                <TxSummary
                    rows={vm.sorted}
                    getCategoryName={vm.getCategoryName}
                    colorForCategory={vm.colorForCategory}
                    moneyFmt={vm.moneyFmt}
                    fmtDate={vm.fmtDate}
                    onRowClick={vm.goToUpdate}
                    onCategoryClick={vm.onSummaryCategoryClick}
                />
            </Collapse>
            <Card
                variant="outlined"
                sx={{
                    borderWidth: { xs: 0, sm: 1 },
                    borderStyle: 'solid',
                    borderColor: 'divider',
                    borderRadius: { xs: 0, sm: 1 },
                    bgcolor: { xs: 'transparent', sm: 'background.paper' },
                    boxShadow: 'none',
                }}
            >
                <CardContent sx={{ p: { xs: 0, sm: 2 }, '&:last-child': { pb: { xs: 0, sm: 3 } } }}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'auto minmax(0, 1fr)',
                            alignItems: "center",
                            mb: 1,
                            gap: 1,
                        }}>
                        <Typography variant="subtitle2" sx={{
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                        }}>

                            {tr("Results (")}{vm.sorted.length})
                        </Typography>

                        <Typography
                            variant="body2"
                            sx={{
                                minWidth: 0,
                                textAlign: { xs: 'right', sm: 'center' },
                                opacity: 0.75,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                            title={vm.rangeLabel}
                        >
                            {vm.rangeLabel}
                        </Typography>
                    </Box>

                    <Divider sx={{ mb: 2 }} />

                    {(vm.filters.categoryId || vm.filters.subcategoryId || displayedEntry || displayedType) && (
                        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            {vm.filters.categoryId && (
                                <Chip
                                    label={`${tr("Category")}: ${vm.getCategoryName(vm.filters.categoryId) || '—'}`}
                                    onClick={() => vm.setFilters((prev) => ({ ...prev, categoryId: '', subcategoryId: '', budgetEntryId: '' }))}
                                    onDelete={() => vm.setFilters((prev) => ({ ...prev, categoryId: '', subcategoryId: '', budgetEntryId: '' }))}
                                    sx={{ bgcolor: `${vm.colorForCategory(vm.filters.categoryId)}22` }}
                                />
                            )}
                            {vm.filters.subcategoryId && (
                                <Chip
                                    label={`${tr("Subcategory")}: ${vm.getSubcategoryName(vm.filters.subcategoryId) || '—'}`}
                                    onClick={() => vm.setFilters((prev) => ({ ...prev, subcategoryId: '', budgetEntryId: '' }))}
                                    onDelete={() => vm.setFilters((prev) => ({ ...prev, subcategoryId: '', budgetEntryId: '' }))}
                                    sx={{ bgcolor: `${vm.colorForSubcategory(vm.filters.subcategoryId)}22` }}
                                />
                            )}
                            {displayedEntry && (
                                <Chip
                                    label={`${tr("Entry / User")}: ${vm.getEntryLabel(displayedEntry)}`}
                                    onClick={toggleEntry}
                                    onDelete={vm.filters.budgetEntryId ? toggleEntry : undefined}
                                    sx={{ bgcolor: `${vm.getEntryColor(displayedEntry)}22` }}
                                />
                            )}
                            {displayedType && (
                                <Chip
                                    label={`${tr("Type")}: ${displayedType === 'INCOME' ? tr("Income") : tr("Expense")}`}
                                    onClick={toggleType}
                                    onDelete={vm.filters.type ? toggleType : undefined}
                                    color={displayedType === 'INCOME' ? 'success' : 'default'}
                                    variant="outlined"
                                />
                            )}
                        </Stack>
                    )}

                    {vm.sorted.length === 0 ? (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>

                            {tr("No transactions match your filters.")}
                        </Typography>
                    ) : (
                        <>
                            <TxTable
                                kind={vm.kind}
                                hideCategory={!!vm.filters.categoryId}
                                hideSubcategory={!!vm.filters.subcategoryId}
                                hideEntry={!!displayedEntry}
                                hideType={!!displayedType}
                                rows={vm.paginatedRows}
                                sortBy={vm.sortBy}
                                sortDir={vm.sortDir}
                                onToggleSort={vm.toggleSort}
                                onRowClick={vm.goToUpdate}
                                onAskDelete={vm.askDelete}
                                onDuplicate={vm.goToDuplicate}
                                fmtDate={vm.fmtDate}
                                moneyFmt={vm.moneyFmt}
                                getCategoryName={vm.getCategoryName}
                                getSubcategoryName={vm.getSubcategoryName}
                                getEntryLabel={vm.getEntryLabel}
                                getEntryColor={vm.getEntryColor}
                                colorForCategory={vm.colorForCategory}
                                colorForSubcategory={vm.colorForSubcategory}
                                getEffectiveType={vm.getEffectiveType}
                            />

                            {vm.sorted.length > vm.pageSize && (
                                <Box
                                    sx={{
                                        display: "flex",
                                        justifyContent: "center",
                                        mt: 3,
                                        mb: 1
                                    }}>
                                    <Pagination
                                        count={Math.ceil(vm.sorted.length / vm.pageSize)}
                                        page={vm.page}
                                        onChange={(_e, v) => {
                                            vm.setPage(v);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        color="primary"
                                    />
                                </Box>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
            <Box sx={{
                display: { xs: 'block', md: 'none' },
                position: 'fixed',
                right: 24,
                bottom: 24,
                zIndex: (t) => t.zIndex.fab,
            }}>
                <Tooltip title={tr("Filters")}>
                    <Badge color="primary" badgeContent={vm.activeFilterCount} invisible={vm.activeFilterCount === 0}>
                        <Fab color="primary" onClick={() => vm.setOpenFilters((v) => !v)}>
                            <FilterListIcon />
                        </Fab>
                    </Badge>
                </Tooltip>
            </Box>
            <TxFiltersDrawer
                open={vm.openFilters && !vm.isDesktop}
                onClose={() => vm.setOpenFilters(false)}
                filters={vm.filters}
                setFilters={vm.setFilters}
                categories={vm.categories}
                subcategories={vm.subcatsOfSelected}
                entriesOfSelected={vm.entriesOfSelectedSubcat}
                teamMembers={vm.teamMembers}
                colorForCategory={vm.colorForCategory}
                colorForSubcategory={vm.colorForSubcategory}
                colorForUser={vm.colorForUser}
                resolveUsername={vm.resolveUsername}
                catName={vm.getCategoryName}
                subName={vm.getSubcategoryName}
            />
            <ConfirmDialog
                open={!!vm.deleteId}
                title={tr("Delete transaction?")}
                body={tr("This action cannot be undone.")}
                error={vm.deleteError}
                loading={vm.deleteLoading}
                onCancel={vm.cancelDelete}
                onConfirm={vm.confirmDelete}
                confirmLabel={tr("Delete")}
                confirmColor="error"
            />
            {editSelection && editSelection.teamId === activeTeamId && (
                <TxBulkEditDialog
                    ids={editSelection.ids}
                    kind={kind}
                    onClose={() => setEditSelection(null)}
                    onSaved={vm.refetch}
                />
            )}
            <TxBulkDeleteDialog
                open={vm.bulkOpen}
                bulkCount={vm.bulkCount}
                bulkPhrase={vm.bulkPhrase}
                bulkLoading={vm.bulkLoading}
                bulkError={vm.bulkError}
                bulkEnabled={vm.bulkEnabled}
                onPhraseChange={vm.setBulkPhrase}
                onClose={vm.closeBulk}
                onConfirm={vm.doBulkDelete}
            />
            </Box>
            <TxFiltersDrawer
                variant="sidebar"
                filters={vm.filters}
                setFilters={vm.setFilters}
                categories={vm.categories}
                subcategories={vm.subcatsOfSelected}
                entriesOfSelected={vm.entriesOfSelectedSubcat}
                teamMembers={vm.teamMembers}
                colorForCategory={vm.colorForCategory}
                colorForSubcategory={vm.colorForSubcategory}
                colorForUser={vm.colorForUser}
                resolveUsername={vm.resolveUsername}
                catName={vm.getCategoryName}
                subName={vm.getSubcategoryName}
            />
        </Box>
    );
}
