'use client';

import * as React from 'react';
import { Stack, TextField } from '@mui/material';

import { HR_ZONE_COLORS } from '../_utils/hrZoneColors';
import { cellSx } from '../_utils/healthColors';
import { HR_ZONE_FIELDS, type HrZoneForm } from '../_utils/hrZonesForm';

export default function HrZonesFields({
    form,
    onChange,
    disabled = false,
    z1InputRef,
}: {
    form: HrZoneForm;
    onChange: (form: HrZoneForm) => void;
    disabled?: boolean;
    z1InputRef?: React.Ref<HTMLInputElement>;
}) {
    return (
        <Stack spacing={1.5}>
            {HR_ZONE_FIELDS.map((field, index) => (
                <TextField
                    key={field.key}
                    inputRef={index === 0 ? z1InputRef : undefined}
                    label={field.label}
                    value={form[field.key]}
                    onChange={(event) => onChange({ ...form, [field.key]: event.target.value })}
                    size="small"
                    fullWidth
                    autoComplete="off"
                    disabled={disabled}
                    slotProps={{
                        htmlInput: { inputMode: 'decimal' },
                    }}
                    sx={{
                        '& .MuiInputBase-root': cellSx({ bgcolor: HR_ZONE_COLORS[index], color: '#212121' }),
                    }}
                />
            ))}
        </Stack>
    );
}
