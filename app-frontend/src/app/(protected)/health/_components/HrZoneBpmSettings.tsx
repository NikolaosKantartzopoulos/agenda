'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';

import type { HrZoneBpmLimits } from '../_types/health-types';
import { DEFAULT_HR_ZONE_BPM, hrZoneBpmFieldMeta } from '../_utils/hrZoneBpm';
import { healthSections } from '../_utils/healthUiLabels';
import { cellSx } from '../_utils/healthColors';

type Props = {
    limits: HrZoneBpmLimits;
    onChange: (limits: HrZoneBpmLimits) => void;
    onSave: () => void;
    saving?: boolean;
};

function parseBpmInput(raw: string, fallback: number): number {
    if (raw === '') return fallback;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : fallback;
}

export default function HrZoneBpmSettings({ limits, onChange, onSave, saving = false }: Props) {
    const fields = hrZoneBpmFieldMeta();

    return (
        <Box sx={{ mt: 3 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    flexWrap: 'wrap',
                    mb: 1,
                }}
            >
                <Typography variant="body1">{healthSections.hrZoneBpm}</Typography>
                <Button
                    size="small"
                    variant="text"
                    disabled={saving}
                    onClick={() => onChange({ ...DEFAULT_HR_ZONE_BPM })}
                >

                    {tr("Reset to defaults")}
                </Button>
            </Box>
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    mb: 2
                }}>

                {tr("Inclusive upper BPM per zone (Z1 ≤114 … Z5 cap 220). Avg/max HR cells use these colors.")}
            </Typography>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', md: 'repeat(5, minmax(0, 1fr))' },
                    gap: 1.5,
                    width: '100%',
                }}
            >
                {fields.map(({ key, label, color }) => (
                    <TextField
                        key={key}
                        label={label}
                        type="number"
                        size="small"
                        fullWidth
                        value={limits[key]}
                        onChange={(e) =>
                            onChange({
                                ...limits,
                                [key]: parseBpmInput(e.target.value, limits[key]),
                            })
                        }
                        slotProps={{
                            inputLabel: { shrink: true },
                            htmlInput: { min: 1, step: 1 },
                        }}
                        sx={{
                            '& .MuiInputBase-root': {
                                ...cellSx({ bgcolor: color, color: '#212121' }),
                            },
                        }}
                    />
                ))}
            </Box>
            <Stack
                direction="row"
                spacing={2}
                sx={{
                    alignItems: "center",
                    justifyContent: "center",
                    mt: 2
                }}>
                <Button variant="contained" onClick={onSave} disabled={saving}>
                    {saving ? tr("Saving…") : tr("Save HR zones")}
                </Button>
            </Stack>
        </Box>
    );
}
