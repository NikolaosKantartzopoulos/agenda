'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Button,
    IconButton,
    InputAdornment,
    Popover,
    Stack,
    Tooltip,
} from '@mui/material';
import { Smile, Search } from 'lucide-react';
import { FOOD_EMOJIS } from '@/app/(protected)/shopping/_common';
import { useT } from '@/i18n/I18nProvider';

export function EmojiPicker({
                                value,
                                onChange,
                                buttonAriaLabel = tr("Pick emoji"),
                            }: {
    value: string;
    onChange: (v: string) => void;
    buttonAriaLabel?: string;
}) {
    const t = useT();
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const [q, setQ] = React.useState('');

    const open = Boolean(anchorEl);
    const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) =>
        setAnchorEl(e.currentTarget);
    const handleClose = () => setAnchorEl(null);
    const BASE_EMOJIS = React.useMemo(
        () => Array.from(new Set(FOOD_EMOJIS as readonly string[])),
        []
    );

    const list = React.useMemo(() => {
        const s = q.trim();
        if (!s) return BASE_EMOJIS;
        return BASE_EMOJIS.filter((e) => e.includes(s));
    }, [q, BASE_EMOJIS]);


    return (
        <>
            <Tooltip title={tr("Pick emoji")}>
                <IconButton size="small" onClick={handleOpen} aria-label={buttonAriaLabel} edge="end">
          <span style={{ fontSize: 18, lineHeight: 1, marginRight: 4 }}>
            {value || ''}
          </span>
                    <Smile size={16} />
                </IconButton>
            </Tooltip>
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                slotProps={{
                    paper: { sx: { p: 1, width: 280 } }
                }}
            >
                <Stack spacing={1}>
                    <SearchField
                        size="small"
                        placeholder={t('common.search')}
                        value={q}
                        onValueChange={setQ}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search size={14} />
                                    </InputAdornment>
                                ),
                            }
                        }}
                    />
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(8, 1fr)',
                            gap: 0.5,
                            maxHeight: 220,
                            overflowY: 'auto',
                            p: 0.5,
                        }}
                    >
                        {list.map((em, i) => (
                            <Button
                                key={`${em}-${i}`}
                                variant="text"
                                onClick={() => {
                                    onChange(em);
                                    handleClose();
                                }}
                                sx={{ minWidth: 0, p: 0.5 }}
                                aria-label={tr("choose {0}", [em])}
                            >
                                <span style={{ fontSize: 20, lineHeight: 1 }}>{em}</span>
                            </Button>
                        ))}
                    </Box>
                </Stack>
            </Popover>
        </>
    );
}
