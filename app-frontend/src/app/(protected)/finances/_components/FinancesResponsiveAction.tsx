'use client';

import * as React from 'react';
import { Button, IconButton, Tooltip, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { ButtonProps } from '@mui/material/Button';
import type { SvgIconComponent } from '@mui/icons-material';

type Props = {
    label: string;
    icon: SvgIconComponent;
    onClick: (event: React.MouseEvent) => void;
    color?: ButtonProps['color'];
    variant?: ButtonProps['variant'];
    disabled?: boolean;
    /** Always icon-only (e.g. delete). Default: icon on mobile, text+icon on desktop. */
    iconOnly?: boolean;
};

/** Icon-only on mobile; text + icon button on md+ desktop (unless iconOnly). */
export default function FinancesResponsiveAction({
    label,
    icon: Icon,
    onClick,
    color = 'inherit',
    variant = 'outlined',
    disabled,
    iconOnly = false,
}: Props) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    if (isDesktop && !iconOnly) {
        return (
            <Button
                size="small"
                variant={variant}
                color={color}
                startIcon={<Icon fontSize="small" />}
                onClick={onClick}
                disabled={disabled}
                sx={{ textTransform: 'none', whiteSpace: 'nowrap', minWidth: 'auto' }}
            >
                {label}
            </Button>
        );
    }

    return (
        <Tooltip title={label}>
            <span>
                <IconButton
                    size="small"
                    color={color}
                    onClick={onClick}
                    disabled={disabled}
                    aria-label={label}
                >
                    <Icon fontSize="small" />
                </IconButton>
            </span>
        </Tooltip>
    );
}
