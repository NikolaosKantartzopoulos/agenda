'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Button,
    Alert,
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useT } from '@/i18n/I18nProvider';
import ColorSwatch from './ColorSwatch';
import { subcategoryListItemColor, type TxFrequency } from '../_utils/budgetEntryFormHelpers';
import type useUpdateBudgetEntryPage from '../_hooks/useUpdateBudgetEntryPage';
import BudgetEntryDeleteDialog from './BudgetEntryDeleteDialog';

type Vm = ReturnType<typeof useUpdateBudgetEntryPage>;

export default function BudgetEntryUpdateForm(vm: Vm) {
    const translate = useT();

    return (
        <>
            {vm.uiError && (
                <Alert severity={vm.uiError.severity} sx={{ mb: 2 }} onClose={vm.clearError}>
                    <strong>{vm.uiError.title}</strong>
                    {vm.uiError.description ? <> — {vm.uiError.description}</> : null}
                </Alert>
            )}
            {vm.bootError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {vm.bootError}
                </Alert>
            )}
            <Paper
                component="form"
                onChange={vm.markDirty}
                onSubmit={(e) => {
                    e.preventDefault();
                    if (vm.isValid && !vm.loading) void vm.onUpdate();
                }}
                elevation={1}
                sx={{ p: 2 }}
            >
                <button type="submit" style={{ display: 'none' }} aria-hidden />

                <Stack spacing={2}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                            gap: 2,
                            alignItems: 'start',
                            '& .MuiFormControl-root': { minWidth: 0 },
                        }}
                    >
                        <FormControl fullWidth>
                            <InputLabel id="category-label">{tr('Category')}</InputLabel>
                            <Select
                                labelId="category-label"
                                label={tr('Category')}
                                value={vm.categoryId}
                                onChange={(e) => vm.setCategoryId(e.target.value)}
                                required
                                sx={{ textTransform: 'none' }}
                            >
                                {vm.categories.map((c) => (
                                    <MenuItem key={c.id} value={c.id} sx={{ textTransform: 'none' }}>
                                        {c.displayName}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl
                            fullWidth
                            disabled={!vm.categoryId || vm.selectableSubcategories.length === 0}
                        >
                            <InputLabel id="subcategory-label">{tr('Subcategory')}</InputLabel>
                            <Select
                                labelId="subcategory-label"
                                label={tr('Subcategory')}
                                value={vm.subcategoryId}
                                onChange={(e) => vm.onSubcategoryChange(e.target.value)}
                                required
                                sx={{ textTransform: 'none' }}
                            >
                                {vm.selectableSubcategories.map((s) => (
                                    <MenuItem key={s.id} value={s.id} sx={{ textTransform: 'none' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color={subcategoryListItemColor(s, vm.memberMap)} />
                                            {s.displayName}
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth disabled={vm.assigneeLocked || !vm.subcategoryId}>
                            <InputLabel id="assignee-label">{tr('Entry assignee')}</InputLabel>
                            <Select
                                labelId="assignee-label"
                                label={tr('Entry assignee')}
                                value={vm.assignee}
                                onChange={(e) => vm.setAssignee(e.target.value)}
                                sx={{ textTransform: 'none' }}
                                renderValue={(val) => {
                                    if (val === 'COMMON') {
                                        return (
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <ColorSwatch color="#999" />
                                                {tr('Common')}
                                            </Box>
                                        );
                                    }
                                    const user3 = vm.memberMap[val as string];
                                    return (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color={user3?.color} />
                                            {user3?.name ?? (val as string)}
                                        </Box>
                                    );
                                }}
                            >
                                {vm.availableAssignees.includes('COMMON') && (
                                    <MenuItem value="COMMON" sx={{ textTransform: 'none' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color="#999" />

                                            {tr('Common')}
                                        </Box>
                                    </MenuItem>
                                )}
                                {vm.members
                                    .filter((m) => m.username && vm.availableAssignees.includes(m.username))
                                    .map((m) => (
                                        <MenuItem
                                            key={m.username}
                                            value={m.username}
                                            sx={{ textTransform: 'none' }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <ColorSwatch color={m.primaryColorHex} />
                                                {m.displayName ?? m.username}
                                            </Box>
                                        </MenuItem>
                                    ))}
                            </Select>
                        </FormControl>
                    </Box>
                    {vm.assigneeConflict && (
                        <Alert severity="warning">
                            {tr(
                                'That assignee already has a budget entry on this subcategory. Choose another assignee or subcategory.',
                            )}
                        </Alert>
                    )}

                    {!vm.subcategoryId && vm.categoryId && vm.selectableSubcategories.length === 0 && (
                        <Alert severity="info">{tr('No subcategories in this category.')}</Alert>
                    )}

                    {vm.assigneeLocked && (
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'text.secondary',
                            }}
                        >
                            {tr('Assignee matches the subcategory owner and cannot be changed here.')}
                        </Typography>
                    )}

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <TextField
                            label={tr('Expected Annual Amount')}
                            type="number"
                            value={vm.annual}
                            onChange={(e) => vm.handleAnnualChange(e.target.value)}
                            fullWidth
                            required
                            slotProps={{
                                htmlInput: { step: '0.01', min: '0' },
                            }}
                        />
                        <TextField
                            label={tr('Per Month (auto)')}
                            type="number"
                            value={vm.monthly}
                            onChange={(e) => vm.handleMonthlyChange(e.target.value)}
                            fullWidth
                            slotProps={{
                                htmlInput: { step: '0.01', min: '0' },
                            }}
                        />
                    </Stack>

                    <FormControl fullWidth>
                        <InputLabel id="frequency-label">{tr('Frequency')}</InputLabel>
                        <Select
                            labelId="frequency-label"
                            label={tr('Frequency')}
                            value={vm.frequency}
                            onChange={(e) => vm.setFrequency(e.target.value as TxFrequency)}
                            disabled={vm.frequencyLockedByTarget}
                            sx={{ textTransform: 'none' }}
                        >
                            <MenuItem value="PER_YEAR" sx={{ textTransform: 'none' }}>
                                {tr('Per Year')}
                            </MenuItem>
                            <MenuItem value="ONGOING" sx={{ textTransform: 'none' }}>
                                {tr('Ongoing')}
                            </MenuItem>
                            <MenuItem value="ONE_OFF" sx={{ textTransform: 'none' }}>
                                {tr('One-Off')}
                            </MenuItem>
                        </Select>
                        {vm.frequencyLockedByTarget && (
                            <Typography
                                variant="caption"
                                sx={{
                                    color: 'text.secondary',
                                    mt: 0.5,
                                    display: 'block',
                                }}
                            >
                                {tr('This subcategory already has entries — frequency must match.')}
                            </Typography>
                        )}
                        {!vm.frequencyLockedByTarget && vm.siblingEntryCount > 0 && (
                            <Typography
                                variant="caption"
                                sx={{
                                    color: 'text.secondary',
                                    mt: 0.5,
                                    display: 'block',
                                }}
                            >
                                {tr('Changing frequency updates all')} {vm.siblingEntryCount + 1}{' '}
                                {tr('entries on this subcategory.')}
                            </Typography>
                        )}
                    </FormControl>

                    <TextField
                        label={tr('Notes')}
                        value={vm.notes}
                        onChange={(e) => vm.setNotes(e.target.value)}
                        placeholder={translate('common.optional')}
                        fullWidth
                        multiline
                        minRows={2}
                    />
                </Stack>

                <Box sx={{ mt: 2 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 1,
                            alignItems: 'center',
                            borderTop: 1,
                            borderColor: 'divider',
                            pt: 2.5,
                            '& .MuiButton-root': { minHeight: 40, borderRadius: 2 },
                        }}
                    >
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Button
                                type="button"
                                color="error"
                                disabled={vm.loading || vm.deleting}
                                onClick={vm.onOpenDeleteDialog}
                            >
                                {tr('Delete')}
                            </Button>
                            <Button
                                type="button"
                                color="inherit"
                                disabled={vm.loading || vm.deleting}
                                onClick={vm.onClear}
                            >
                                {tr('Clear')}
                            </Button>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                            <Button
                                type="button"
                                variant="outlined"
                                color="inherit"
                                disabled={vm.loading || vm.deleting}
                                onClick={vm.onBack}
                            >
                                {tr('Cancel')}
                            </Button>
                            <Button
                                type="button"
                                variant="contained"
                                disableElevation
                                disabled={!vm.isValid || vm.loading || vm.deleting}
                                onClick={vm.onUpdate}
                            >
                                {vm.loading || vm.deleting ? tr('Saving…') : tr('Save changes')}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Paper>
            <BudgetEntryDeleteDialog
                confirmOpen={vm.confirmOpen}
                deleting={vm.deleting}
                onCloseDeleteDialog={vm.onCloseDeleteDialog}
                onDelete={vm.onDelete}
            />
        </>
    );
}
