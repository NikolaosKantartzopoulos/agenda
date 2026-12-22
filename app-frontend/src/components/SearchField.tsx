'use client';

import { useRef, type Ref } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { mergeSlotProps, useForkRef } from '@mui/material/utils';
import { translate as tr } from '@/i18n/translate';

type SearchFieldProps = Omit<TextFieldProps<'outlined'>, 'variant' | 'value' | 'defaultValue' | 'onChange' | 'inputRef'> & {
    value: string;
    onValueChange: (value: string) => void;
    inputRef?: Ref<HTMLInputElement>;
    clearButtonSx?: SxProps<Theme>;
};

export default function SearchField({
    value,
    onValueChange,
    inputRef,
    slotProps,
    clearButtonSx = { width: 28 },
    ...props
}: SearchFieldProps) {
    const searchRef = useRef<HTMLInputElement>(null);
    const mergedInputRef = useForkRef(searchRef, inputRef);
    const endAdornment = value && !props.disabled ? (
        <InputAdornment position="end">
            <IconButton
                type="button"
                edge="end"
                size="small"
                aria-label={tr("clear search")}
                sx={clearButtonSx}
                onMouseDown={(event) => event.preventDefault()}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
                }}
                onClick={() => {
                    searchRef.current?.focus();
                    onValueChange('');
                }}
            >
                <CloseIcon fontSize="small" />
            </IconButton>
        </InputAdornment>
    ) : undefined;

    return (
        <TextField
            variant="outlined"
            size="small"
            {...props}
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            inputRef={mergedInputRef}
            slotProps={{
                ...slotProps,
                input: mergeSlotProps(slotProps?.input, {
                    endAdornment,
                    sx: {
                        '& > .MuiInputAdornment-root': {
                            alignSelf: 'stretch',
                            maxHeight: 'none',
                        },
                        '& > .MuiInputAdornment-positionEnd': {
                            alignItems: 'stretch',
                            '& > .MuiIconButton-root': { py: 0 },
                        },
                    },
                }),
            }}
        />
    );
}
