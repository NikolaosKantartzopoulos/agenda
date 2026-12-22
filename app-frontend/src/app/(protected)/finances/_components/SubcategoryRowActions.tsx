'use client';

import { translate as tr } from '@/i18n/translate';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import FinancesRowActionsMenu, { type FinancesRowAction } from './FinancesRowActionsMenu';

export default function SubcategoryRowActions({
    name,
    canAddEntry,
    entries,
    onAddEntry,
    onEditEntry,
    onEditSub,
    onDeleteSub,
}: {
    name: string;
    canAddEntry: boolean;
    entries: { id: string; label: string }[];
    onAddEntry: () => void;
    onEditEntry: (id: string) => void;
    onEditSub: () => void;
    onDeleteSub: () => void;
}) {
    const actions: FinancesRowAction[] = [];
    if (canAddEntry)
        actions.push({ key: 'add-entry', label: tr('Add entry'), icon: AddIcon, onClick: onAddEntry });
    for (const entry of entries) {
        actions.push({
            key: entry.id,
            label: tr('Edit entry · {0}', [entry.label]),
            icon: AccountBalanceWalletOutlinedIcon,
            onClick: () => onEditEntry(entry.id),
        });
    }
    actions.push(
        { key: 'edit', label: tr('Edit'), icon: EditIcon, onClick: onEditSub },
        { key: 'delete', label: tr('Delete'), icon: DeleteOutlined, onClick: onDeleteSub, destructive: true },
    );
    return <FinancesRowActionsMenu label={`${tr('Actions')} · ${name}`} actions={actions} />;
}
