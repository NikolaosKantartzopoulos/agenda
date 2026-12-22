'use client';

import { Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import type { HrZonesSection } from '../_types/health-types';

import { HR_ZONE_COLORS } from '../_utils/hrZoneColors';
import { cellSx } from '../_utils/healthColors';

const ZONE_COLORS = [...HR_ZONE_COLORS];
const ZONE_LABELS = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] as const;

type Props = {
    zones?: HrZonesSection | null;
    compact?: boolean;
    hideTable?: boolean;
};

export function formatHrZones(zones?: HrZonesSection | null): string {
    if (!zones) return '—';
    const parts = [zones.z1, zones.z2, zones.z3, zones.z4, zones.z5];
    if (parts.every((v) => v == null)) return '—';
    return parts.map((v) => (v != null ? v : '—')).join(' / ');
}

export function hasHrZoneValues(zones?: HrZonesSection | null): zones is HrZonesSection {
    if (!zones) return false;
    return [zones.z1, zones.z2, zones.z3, zones.z4, zones.z5].some((v) => v != null);
}

export function HrZonesTable({ zones }: { zones: HrZonesSection }) {
    const values = [zones.z1, zones.z2, zones.z3, zones.z4, zones.z5];

    return (
        <Table
            size="small"
            sx={{
                width: '100%',
                maxWidth: { xs: '100%', md: 360 },
                tableLayout: 'fixed',
            }}
        >
            <TableHead>
                <TableRow>
                    {ZONE_LABELS.map((label) => (
                        <TableCell key={label} align="center" sx={{ py: 0.5, fontWeight: 600 }}>
                            {label}
                        </TableCell>
                    ))}
                </TableRow>
            </TableHead>
            <TableBody>
                <TableRow>
                    {values.map((value, index) => (
                        <TableCell
                            key={ZONE_LABELS[index]}
                            align="center"
                            sx={{
                                py: 0.5,
                                ...cellSx({
                                    bgcolor: ZONE_COLORS[index],
                                    color: index >= 3 ? '#fff' : '#212121',
                                }),
                            }}
                        >
                            {value != null ? `${value}%` : '—'}
                        </TableCell>
                    ))}
                </TableRow>
            </TableBody>
        </Table>
    );
}

function HrZonesShareBar({ zones }: { zones: HrZonesSection }) {
    const values = [zones.z1, zones.z2, zones.z3, zones.z4, zones.z5];

    return (
        <Stack direction="row" spacing={0.5} sx={{ height: 8, borderRadius: 1, overflow: 'hidden' }}>
            {values.map((value, index) =>
                value != null && value > 0 ? (
                    <Stack
                        key={ZONE_LABELS[index]}
                        sx={{
                            flex: value,
                            bgcolor: ZONE_COLORS[index],
                            minWidth: 4,
                        }}
                    />
                ) : null
            )}
        </Stack>
    );
}

export default function HrZonesRow({ zones, compact, hideTable = false }: Props) {
    if (!hasHrZoneValues(zones)) {
        return (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                —
            </Typography>
        );
    }

    if (compact) {
        return (
            <Typography variant="body2" sx={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                {formatHrZones(zones)}
            </Typography>
        );
    }

    return (
        <Stack spacing={1}>
            {hideTable ? null : <HrZonesTable zones={zones} />}
            <HrZonesShareBar zones={zones} />
        </Stack>
    );
}
