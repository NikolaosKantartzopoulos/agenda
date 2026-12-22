'use client';

import SearchField from '@/components/SearchField';
import type { ReactNode } from 'react';
import { Box, Button, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { translate as tr } from '@/i18n/translate';
import { setupFontSx } from './FinancesSetupPage';

export default function SetupListToolbar({
    query,
    onQueryChange,
    filter,
    onFilterChange,
    options,
    filterLabel,
    count,
    total,
    extraFilter,
}: {
    query: string;
    onQueryChange: (value: string) => void;
    filter: string;
    onFilterChange: (value: string) => void;
    options: { value: string; label: string }[];
    filterLabel: string;
    count: number;
    total: number;
    extraFilter?: { control: ReactNode; active: boolean; clear: () => void };
}) {
    return (
        <Box sx={{ mb: 2.5 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                <SearchField
                    size="small"
                    placeholder={tr('Search by name…')}
                    value={query}
                    onValueChange={onQueryChange}
                    slotProps={{
                        htmlInput: { 'aria-label': tr('Search by name…') },
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
                                </InputAdornment>
                            ),
                        },
                    }}
                    sx={{ flex: '1 1 240px', '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
                <TextField
                    select
                    size="small"
                    label={filterLabel}
                    slotProps={{ select: { MenuProps: { slotProps: { paper: { sx: setupFontSx } } } } }}
                    value={filter}
                    onChange={(e) => onFilterChange(e.target.value)}
                    sx={{
                        flex: { xs: '1 1 150px', sm: '0 1 220px' },
                        '& .MuiOutlinedInput-root': { borderRadius: 2 },
                    }}
                >
                    <MenuItem value="all">{tr('All')}</MenuItem>
                    {options.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                            {option.label}
                        </MenuItem>
                    ))}
                </TextField>
                {extraFilter?.control}
                {(query || filter !== 'all' || extraFilter?.active) && (
                    <Button
                        size="small"
                        onClick={() => {
                            onQueryChange('');
                            onFilterChange('all');
                            extraFilter?.clear();
                        }}
                    >
                        {tr('Clear filters')}
                    </Button>
                )}
            </Box>
            <Typography aria-live="polite" sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 1.5 }}>
                {tr('Showing {0} of {1}', [count, total])}
            </Typography>
        </Box>
    );
}
