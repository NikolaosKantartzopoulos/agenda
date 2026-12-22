'use client';

import { useId, useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DensityMediumIcon from '@mui/icons-material/DensityMedium';
import DensitySmallIcon from '@mui/icons-material/DensitySmall';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ViewAgendaOutlinedIcon from '@mui/icons-material/ViewAgendaOutlined';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import WrapTextIcon from '@mui/icons-material/WrapText';
import { IconButton, ListItemIcon, ListItemText, ListSubheader, Menu, MenuItem, Tooltip } from '@mui/material';
import { translate as tr } from '@/i18n/translate';
import type { ShoppingItemLayout } from '../_hooks/useShoppingItemColumns';

type Props = {
    categoryColumns: boolean;
    setCategoryColumns: (twoColumns: boolean) => void;
    itemLayout: ShoppingItemLayout;
    setItemLayout: (layout: ShoppingItemLayout) => void;
    leftAlignGridItems: boolean;
    setLeftAlignGridItems: (leftAligned: boolean) => void;
    tallItems: boolean;
    setTallItems: (tall: boolean) => void;
};

export default function ShoppingDisplaySettings({
    categoryColumns,
    setCategoryColumns,
    itemLayout,
    setItemLayout,
    leftAlignGridItems,
    setLeftAlignGridItems,
    tallItems,
    setTallItems,
}: Props) {
    const menuId = useId();
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const close = () => setAnchor(null);
    const settingsLabel = tr("Settings");
    const sections = [
        {
            label: tr("Categories on desktop"),
            options: [
                { label: tr("One column"), Icon: ViewAgendaOutlinedIcon, checked: !categoryColumns, select: () => setCategoryColumns(false) },
                { label: tr("Two columns"), Icon: ViewColumnOutlinedIcon, checked: categoryColumns, select: () => setCategoryColumns(true) },
            ],
        },
        {
            label: tr("Entries"),
            options: [
                { label: tr("Row wrap"), Icon: WrapTextIcon, checked: itemLayout === 'wrap', select: () => setItemLayout('wrap') },
                { label: tr("Grid"), Icon: GridViewOutlinedIcon, checked: itemLayout === 'columns', select: () => setItemLayout('columns') },
            ],
        },
        ...(itemLayout === 'columns' ? [{
            label: tr("Grid alignment"),
            options: [
                { label: tr("Centered"), Icon: FormatAlignCenterIcon, checked: !leftAlignGridItems, select: () => setLeftAlignGridItems(false) },
                { label: tr("Left aligned"), Icon: FormatAlignLeftIcon, checked: leftAlignGridItems, select: () => setLeftAlignGridItems(true) },
            ],
        }] : []),
        {
            label: tr("Button height"),
            options: [
                { label: tr("Standard"), Icon: DensitySmallIcon, checked: !tallItems, select: () => setTallItems(false) },
                { label: tr("Taller"), Icon: DensityMediumIcon, checked: tallItems, select: () => setTallItems(true) },
            ],
        },
    ];

    return (
        <>
            <Tooltip title={settingsLabel}>
                <IconButton
                    size="small"
                    aria-label={settingsLabel}
                    aria-haspopup="menu"
                    aria-controls={anchor ? menuId : undefined}
                    aria-expanded={Boolean(anchor)}
                    onClick={(event) => setAnchor(event.currentTarget)}
                    sx={{
                        width: 'var(--shopping-toolbar-control-height)',
                        height: 'var(--shopping-toolbar-control-height)',
                        p: 0,
                        flexShrink: 0,
                        border: 1,
                        borderColor: (theme) => theme.vars
                            ? theme.alpha(theme.vars.palette.common.onBackground, 0.23)
                            : theme.alpha(theme.palette.mode === 'dark' ? '#fff' : '#000', 0.23),
                        borderRadius: 'var(--shopping-toolbar-radius)',
                        ...(anchor && { bgcolor: 'action.selected', color: 'primary.main' }),
                    }}
                >
                    <SettingsOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
            <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={close}
                variant="menu"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 0.75,
                            minWidth: 216,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 2,
                        },
                    },
                    list: {
                        id: menuId,
                        'aria-label': settingsLabel,
                        sx: {
                            p: 0.75,
                            '& .MuiListSubheader-root': {
                                px: 1.25,
                                lineHeight: 2,
                                fontWeight: 700,
                                bgcolor: 'transparent',
                                '&:not(:first-child)': { mt: 0.75, pt: 0.75, borderTop: 1, borderColor: 'divider' },
                            },
                            '& .MuiMenuItem-root': {
                                minHeight: 40,
                                px: 1.25,
                                borderRadius: 1.25,
                                '&.Mui-selected': { color: 'primary.main' },
                                '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 32 },
                            },
                        },
                    },
                }}
            >
                {sections.flatMap(({ label, options }) => [
                    <ListSubheader key={label} disableSticky>{label}</ListSubheader>,
                    ...options.map(({ label, Icon, checked, select }) => (
                        <MenuItem
                            key={label}
                            role="menuitemradio"
                            aria-checked={checked}
                            selected={checked}
                            onClick={() => {
                                select();
                                close();
                            }}
                        >
                            <ListItemIcon><Icon fontSize="small" /></ListItemIcon>
                            <ListItemText>{label}</ListItemText>
                            {checked && <CheckRoundedIcon fontSize="small" sx={{ ml: 1.5 }} />}
                        </MenuItem>
                    )),
                ])}
            </Menu>
        </>
    );
}
