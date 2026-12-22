'use client';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';
import { updateTransaction } from '@/app/(protected)/finances/_api/transactions-api';
import { useQueryClient } from '@tanstack/react-query';
import { invalidateTransactionCache } from '../../_helpers/invalidateTransactionCache';
import { transactionEditReturnHref } from '../../_utils/transactionEditHref';
import TxForm, { TxInitial, TxSubmitPayload } from '../../_components/TxForm';

type Kind = 'ongoing' | 'one-off' | 'per-year';

export default function TxUpdatePage() {
    const { kind } = useParams<{ kind: Kind }>();
    if (!['ongoing', 'one-off', 'per-year'].includes(kind)) throw new Error(tr("Unsupported kind: {0}", [kind]));

    const params = useSearchParams();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId } = useMeContext();

    const txId = params.get('id');
    const initial: TxInitial = {
        catId: params.get('categoryId'),
        subId: params.get('subcategoryId'),
        entryId: params.get('budgetEntryId'),
        amount: params.get('amount') ?? '',
        dateIso: params.get('date') ?? undefined,
        note: params.get('note') ?? '',
    };

    const handleUpdate = async (p: TxSubmitPayload) => {
        if (!txId) return;

        router.replace(transactionEditReturnHref(params.get('returnTo')));

        void (async () => {
            try {
                await updateTransaction(kind, txId, p);
                await invalidateTransactionCache(queryClient, activeTeamId);
                toast.success(tr("Transaction updated"));
            } catch (e: unknown) {
                const err = e as { api?: { message?: string }; message?: string };
                toast.error(err.api?.message ?? err.message ?? tr("Failed to update transaction"));
            }
        })();
    };

    return (
        <TxForm
            mode="update"
            kind={kind}
            initial={initial}
            onSubmit={handleUpdate}
            submitLabel={tr("Update")}
        />
    );
}
