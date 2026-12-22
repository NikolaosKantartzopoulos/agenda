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
import { categoryHexColor, subcategoryHexColor, type TxFrequency } from '../_utils/budgetEntryFormHelpers';
import type useCreateBudgetEntryPage from '../_hooks/useCreateBudgetEntryPage';

type Vm = ReturnType<typeof useCreateBudgetEntryPage>;

export default function BudgetEntryCreateForm(vm: Vm) {
    const translate = useT();

    return (
        <>
            {vm.uiError && !vm.hasInlineFieldErrors && (
                <Alert severity={vm.uiError.severity} sx={{ mb: 2 }} onClose={vm.clearError}>
                    <strong>{vm.uiError.title}</strong>
                    {vm.uiError.description ? <> — {vm.uiError.description}</> : null}
                </Alert>
            )}
            <Paper
                component="form"
                onChange={vm.markDirty}
                onSubmit={(e) => {
                    e.preventDefault();
                    if (vm.isValid && !vm.loading) void vm.onCreate();
                }}
                sx={{ p: 2 }}
                elevation={1}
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
                        <FormControl fullWidth ref={vm.categorySelectRef}>
                            <InputLabel id="category-label">{tr('Category')}</InputLabel>
                            <Select
                                labelId="category-label"
                                label={tr('Category')}
                                value={vm.categoryId}
                                onChange={(e) => vm.setCategoryId(e.target.value)}
                                required
                                renderValue={(val) => {
                                    const cat = vm.categories.find((x) => x.categoryId === val);
                                    return (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color={cat ? categoryHexColor(cat) : undefined} />
                                            {cat?.categoryDisplayName ?? ''}
                                        </Box>
                                    );
                                }}
                            >
                                {vm.sortedCats.map((c) => (
                                    <MenuItem key={c.categoryId} value={c.categoryId}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                width: '100%',
                                            }}
                                        >
                                            <ColorSwatch color={categoryHexColor(c)} />
                                            <Box component="span">{c.categoryDisplayName}</Box>
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl
                            fullWidth
                            disabled={!vm.categoryId || !vm.subcatsForCurrent.length}
                            error={!!vm.subcategoryFieldError}
                        >
                            <InputLabel id="subcategory-label">{tr('Subcategory')}</InputLabel>
                            <Select
                                labelId="subcategory-label"
                                label={tr('Subcategory')}
                                value={vm.subcategoryId}
                                onChange={(e) => vm.onSubcategoryChange(e.target.value)}
                                required
                                renderValue={(val) => {
                                    const sub = vm.subcatsForCurrent.find((x) => x.subcategoryId === val);
                                    return (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color={sub ? subcategoryHexColor(sub) : undefined} />
                                            {sub?.subcategoryDisplayName ?? ''}
                                        </Box>
                                    );
                                }}
                            >
                                {vm.subcatsForCurrent.map((s) => (
                                    <MenuItem key={s.subcategoryId} value={s.subcategoryId}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color={subcategoryHexColor(s)} />
                                            {s.subcategoryDisplayName}
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                            {vm.subcategoryFieldError && (
                                <Typography
                                    variant="caption"
                                    color="error"
                                    sx={{ mt: 0.5, display: 'block' }}
                                >
                                    {vm.subcategoryFieldError}
                                </Typography>
                            )}
                        </FormControl>

                        <FormControl fullWidth disabled={vm.assigneeLocked || !vm.subcategoryId}>
                            <InputLabel id="assignee-label">{tr('Entry assignee')}</InputLabel>
                            <Select
                                labelId="assignee-label"
                                label={tr('Entry assignee')}
                                value={vm.assignee}
                                onChange={(e) => vm.setAssignee(e.target.value)}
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
                                    const user = vm.memberMap[val];
                                    return (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                            }}
                                        >
                                            <ColorSwatch color={user?.color} />
                                            {user?.name ?? val}
                                        </Box>
                                    );
                                }}
                            >
                                {vm.availableAssignees.includes('COMMON') && (
                                    <MenuItem value="COMMON">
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
                                        <MenuItem key={m.username} value={m.username}>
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

                    {vm.subcategoryId && !vm.canAddToSelectedSub && (
                        <Alert severity="warning">
                            {tr(
                                'Every assignee on this subcategory already has a budget entry. Edit an existing entry or pick another subcategory.',
                            )}
                        </Alert>
                    )}

                    {!vm.subcategoryId && vm.categoryId && vm.subcatsForCurrent.length === 0 && (
                        <Alert severity="info">
                            {tr('No subcategories in this category can accept another budget entry.')}
                        </Alert>
                    )}

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <TextField
                            label={tr('Expected Annual Amount')}
                            type="number"
                            value={vm.annual}
                            onChange={(e) => vm.handleAnnualChange(e.target.value)}
                            fullWidth
                            required
                            error={vm.amountError || !!vm.amountFieldError}
                            helperText={
                                vm.amountFieldError ??
                                (vm.amountError ? tr('Enter a valid non-negative amount') : ' ')
                            }
                            slotProps={{
                                htmlInput: { step: '0.01', min: '0' },
                                formHelperText: { sx: { minHeight: 20, m: 0, mt: 0.5 } },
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

                    <FormControl fullWidth error={!!vm.frequencyFieldError}>
                        <InputLabel id="frequency-label">{tr('Frequency')}</InputLabel>
                        <Select
                            labelId="frequency-label"
                            label={tr('Frequency')}
                            value={vm.frequency}
                            onChange={(e) => vm.setFrequency(e.target.value as TxFrequency)}
                            disabled={vm.frequencyLocked}
                        >
                            <MenuItem value="PER_YEAR">{tr('Per Year')}</MenuItem>
                            <MenuItem value="ONGOING">{tr('Ongoing')}</MenuItem>
                            <MenuItem value="ONE_OFF">{tr('One-Off')}</MenuItem>
                        </Select>
                        {vm.frequencyFieldError ? (
                            <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                                {vm.frequencyFieldError}
                            </Typography>
                        ) : vm.frequencyLocked ? (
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
                        ) : null}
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
                            <Button type="button" color="inherit" disabled={vm.loading} onClick={vm.onClear}>
                                {tr('Clear')}
                            </Button>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                            <Button
                                type="button"
                                variant="outlined"
                                color="inherit"
                                disabled={vm.loading}
                                onClick={vm.onBack}
                            >
                                {tr('Cancel')}
                            </Button>
                            <Button
                                type="button"
                                variant="contained"
                                disableElevation
                                disabled={!(vm.isValid && !vm.amountError) || vm.loading}
                                onClick={vm.onCreate}
                            >
                                {vm.loading ? tr('Saving…') : tr('Create')}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Paper>
        </>
    );
}
