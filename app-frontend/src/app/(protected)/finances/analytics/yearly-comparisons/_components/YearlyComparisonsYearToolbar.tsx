'use client';

import { Box, Chip } from '@mui/material';

type Props = {
    budgetYears: number[];
    selectedYears: Set<number>;
    toggleYear: (year: number) => void;
};

export default function YearlyComparisonsYearToolbar({ budgetYears, selectedYears, toggleYear }: Props) {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
            {budgetYears.map((year) => {
                const selected = selectedYears.has(year);
                return (
                    <Chip
                        key={year}
                        label={year}
                        clickable
                        size="small"
                        aria-pressed={selected}
                        color={selected ? 'primary' : 'default'}
                        variant={selected ? 'filled' : 'outlined'}
                        onClick={() => toggleYear(year)}
                        sx={{ fontWeight: 600, height: 28 }}
                    />
                );
            })}
        </Box>
    );
}
