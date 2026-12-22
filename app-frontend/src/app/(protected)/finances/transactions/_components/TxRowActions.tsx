'use client';

import { useId, useState } from 'react';
import { Divider, IconButton, ListItemIcon, ListSubheader, Menu, MenuItem } from '@mui/material';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EuroOutlinedIcon from '@mui/icons-material/EuroOutlined';
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { translate as tr } from '@/i18n/translate';
import TxQuickEditDialog, { type TxQuickEditField } from './TxQuickEditDialog';
import type { TxListKind, TxRow } from './types';

export default function TxRowActions({
    row,
    kind,
    onDuplicate,
    onDelete,
}: {
    row: TxRow;
    kind: TxListKind | 'all';
    onDuplicate: () => void;
    onDelete: () => void;
}) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [editField, setEditField] = useState<TxQuickEditField | null>(null);
    const menuId = useId();
    const close = () => setAnchor(null);
    const rowKind = row.kind ?? kind;
    const editLabels = {
        category: { label: tr("Category"), title: tr("Edit category"), icon: CategoryOutlinedIcon },
        amount: { label: tr("Amount"), title: tr("Edit amount"), icon: EuroOutlinedIcon },
        date: { label: tr("Date"), title: tr("Edit date"), icon: CalendarTodayOutlinedIcon },
        details: { label: tr("Details"), title: tr("Edit details"), icon: NotesOutlinedIcon },
    };
    const editFields: TxQuickEditField[] = ['category', 'amount', 'date', 'details'];

    return (
        <>
            <IconButton
                size="small"
                aria-label={tr("Transaction actions")}
                aria-haspopup="menu"
                aria-expanded={Boolean(anchor)}
                aria-controls={anchor ? menuId : undefined}
                onClick={(event) => {
                    event.stopPropagation();
                    setAnchor(event.currentTarget);
                }}
            >
                <SettingsOutlinedIcon fontSize="small" />
            </IconButton>
            <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={close}
                onClick={(event) => event.stopPropagation()}
                slotProps={{ list: { id: menuId, 'aria-label': tr("Transaction actions") } }}
            >
                {rowKind !== 'all' && <ListSubheader disableSticky>{tr("Quick edit")}</ListSubheader>}
                {rowKind !== 'all' && editFields.map((field) => {
                    const { label, icon: Icon } = editLabels[field];
                    return (
                        <MenuItem key={field} onClick={() => {
                            close();
                            setEditField(field);
                        }}>
                            <ListItemIcon>
                                <Icon fontSize="small" />
                            </ListItemIcon>
                            {label}
                        </MenuItem>
                    );
                })}
                {rowKind !== 'all' && <Divider />}
                <MenuItem onClick={() => {
                    close();
                    onDuplicate();
                }}>
                    <ListItemIcon>
                        <ContentCopyOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    {tr("Duplicate")}
                </MenuItem>
                <MenuItem sx={{ color: 'error.main' }} onClick={() => {
                    close();
                    onDelete();
                }}>
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <DeleteOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    {tr("Delete")}
                </MenuItem>
            </Menu>
            {editField && rowKind !== 'all' && (
                <TxQuickEditDialog
                    field={editField}
                    title={editLabels[editField].title}
                    kind={rowKind}
                    row={row}
                    onClose={() => setEditField(null)}
                />
            )}
        </>
    );
}
