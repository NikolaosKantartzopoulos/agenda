'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';

import type { MacroRangeDto } from '../_types/health-types';
import { HEALTH_COLOR_LEGEND, cellSx, macroTierRowStyle } from '../_utils/healthColors';
import ColoredTableCell from './ColoredTableCell';

type Props = {
    ranges: MacroRangeDto[];
};

export default function MacroRangesColorTable({ ranges }: Props) {
    return (
        <Stack spacing={2}>
            <Stack
                direction="row"
                useFlexGap
                sx={{
                    flexWrap: "wrap",
                    gap: 1
                }}>
                {HEALTH_COLOR_LEGEND.filter((item) => (item.label as string) !== tr("In-range macros (per tier)")).map(
                    (item) => (
                        <Box
                            key={item.label}
                            sx={{
                                ...cellSx(item.style),
                                px: 1.5,
                                py: 0.5,
                                borderRadius: 1,
                                fontSize: '0.75rem',
                            }}
                        >
                            {item.label}
                        </Box>
                    )
                )}
            </Stack>
            <TableContainer>
                <Table
                    size="small"
                    sx={{
                        '& .MuiTableCell-root': { py: 0.5, px: 1, lineHeight: 1.43 },
                    }}
                >
                    <TableHead>
                        <TableRow>
                            <TableCell>{tr("Tier")}</TableCell>
                            <TableCell align="right">{tr("Calories")}</TableCell>
                            <TableCell align="right">{tr("Fat (g)")}</TableCell>
                            <TableCell align="right">{tr("Protein (g)")}</TableCell>
                            <TableCell align="right">{tr("Carbs (g)")}</TableCell>
                            <TableCell align="right">{tr("Fiber (g)")}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {ranges.map((r) => {
                            const tierStyle = macroTierRowStyle(r.rangeName);
                            return (
                                <TableRow key={r.id}>
                                    <ColoredTableCell colorStyle={tierStyle}>
                                        {r.rangeName}
                                    </ColoredTableCell>
                                    <ColoredTableCell align="right" colorStyle={tierStyle}>
                                        {r.minCalories}–{r.maxCalories}
                                    </ColoredTableCell>
                                    <ColoredTableCell align="right" colorStyle={tierStyle}>
                                        {r.minFat}–{r.maxFat}
                                    </ColoredTableCell>
                                    <ColoredTableCell align="right" colorStyle={tierStyle}>
                                        {r.minProtein}–{r.maxProtein}
                                    </ColoredTableCell>
                                    <ColoredTableCell align="right" colorStyle={tierStyle}>
                                        {r.minCarbs}–{r.maxCarbs}
                                    </ColoredTableCell>
                                    <ColoredTableCell align="right" colorStyle={tierStyle}>
                                        {r.minFiber}–{r.maxFiber}
                                    </ColoredTableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
            <Typography variant="caption" sx={{
                color: "text.secondary"
            }}>

                {tr("Row colors match daily log cells on /health for that calorie tier (e.g. Very Low → white, Surplus → red). Fat, protein, carbs, and fiber use the same tier coloring when in / below / above the band for that tier.")}
            </Typography>
        </Stack>
    );
}
