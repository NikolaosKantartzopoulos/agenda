'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Checkbox, Stack, Typography } from '@mui/material';
import SourcePillMui from './SourcePillMui';

type Row = {
    categoryId: string;
    categoryName: string;
    subcategoryName: string;
    expectedYearlyAccordingToBudget: number | null;
    projectedYearlyAccordingToBudget: number | null;
};

type Props = {
    rows: Row[];
    sortBy?: 'expected' | 'ratio';
    fromDate: string;
    toDate: string;
    selected: Record<string, boolean>;                          // nameKey -> checked
    onToggle: (nameKey: string) => void;                        // toggle single nameKey
    onToggleCategory?: (categoryName: string, checked: boolean) => void; // set-to semantics
};

const nameKey = (cat: string, src: string) => `${cat}:::${src}`;

export default function CategorySourcesListMui({
                                                   rows, sortBy = 'expected', fromDate, toDate, selected, onToggle, onToggleCategory,
                                               }: Props) {
    const grouped = React.useMemo(() => {
        const map = new Map<string, Array<{ source: string; expected: number; projected: number; ratio: number, categoryId: string }>>();
        for (const row2 of rows) {
            const cat = row2.categoryName || '—';
            const src = row2.subcategoryName || '—';
            const exp = Number(row2.expectedYearlyAccordingToBudget ?? 0);
            const proj = Number(row2.projectedYearlyAccordingToBudget ?? 0);
            const ratio = exp > 0 ? proj / exp : (proj > 0 ? Infinity : 1);
            const categoryId = row2.categoryId;
            if (!map.has(cat)) map.set(cat, []);
            map.get(cat)!.push({ source: src, expected: exp, projected: proj, ratio, categoryId });
        }
        return [...map.entries()]
            .sort(([item2], [item3]) => item2.localeCompare(item3))
            .map(([category, items]) => ({
                category,
                items: items.sort((a, b) => b.projected - a.projected),
            }));
    }, [rows]);
    const ratioSortedItems = React.useMemo(() => grouped
        .flatMap(({ category, items }) => items.map(item => ({ ...item, category })))
        .sort((a, b) => {
            if (a.ratio !== b.ratio) return a.ratio > b.ratio ? -1 : 1;
            if (a.expected !== b.expected) return b.expected - a.expected;
            return a.source.localeCompare(b.source) || a.category.localeCompare(b.category);
        }), [grouped]);

    const renderSource = (category: string, { source, expected, projected, ratio, categoryId }: typeof ratioSortedItems[number]) => {
        const key = nameKey(category, source);
        const expectedLink = `/finances/yearly-budget/${toDate.slice(0,4)}?category=${encodeURIComponent(categoryId)}`;
        const actualLink = `/finances/logs/money/actual-charts?category=${encodeURIComponent(category)}&source=${encodeURIComponent(source)}&eventDateFrom=${fromDate}&eventDateTo=${toDate}`;

        return (
            <SourcePillMui
                key={key}
                sourceId={source}
                categoryId={categoryId}
                fromDate={fromDate}
                subcategoryLabel={source}
                expected={expected}
                projected={projected}
                ratio={ratio}
                expectedLink={expectedLink}
                actualLink={actualLink}
                checked={!!selected[key]}
                onToggle={() => onToggle(key)}
            />
        );
    };

    return (
        <Box
            sx={{
                mt: 2,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))',
                gap: 2,
                alignItems: 'start',
            }}
        >
            {sortBy === 'ratio' ? ratioSortedItems.map(item => renderSource(item.category, item)) : grouped.map(({ category, items }) => {
                const keys = items.map(it => nameKey(category, it.source));
                const allSelected = keys.every(k => !!selected[k]);
                const someSelected = keys.some(k => !!selected[k]);

                const applyCategory = (checked: boolean) => {
                    if (onToggleCategory) {
                        onToggleCategory(category, checked);
                        return;
                    }
                    // Fallback: set-to semantics via per-item toggles
                    for (const key2 of keys) {
                        const isOn = !!selected[key2];
                        if (checked && !isOn) onToggle(key2);
                        if (!checked && isOn) onToggle(key2);
                    }
                };

                return (
                    <Box key={category} sx={{ minWidth: 0 }}>
                        <Stack
                            component="label"
                            direction="row"
                            sx={{
                                alignItems: "center",
                                gap: 1,
                                mb: 1,
                                userSelect: 'none',
                                color: 'text.primary',
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                                pb: 0.75
                            }}>
                            <Checkbox
                                checked={allSelected}
                                indeterminate={!allSelected && someSelected}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    applyCategory(e.target.checked);
                                }}
                                slotProps={{ input: { 'aria-label': tr("Include all {0} in chart", [category]) } }}
                                sx={{ p: 0.5 }}
                            />
                            <Typography variant="subtitle2">{category}</Typography>
                        </Stack>
                        <Stack direction="column" sx={{
                            gap: 1
                        }}>
                            {items.map(item => renderSource(category, { ...item, category }))}
                        </Stack>
                    </Box>
                );
            })}
        </Box>
    );
}
