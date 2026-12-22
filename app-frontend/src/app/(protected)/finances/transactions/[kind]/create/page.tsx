'use client';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';
import { createTransaction } from '@/app/(protected)/finances/_api/transactions-api';
import TxForm, { type TxInitial, type TxSubmitPayload } from '../../_components/TxForm';
import { useQueryClient } from '@tanstack/react-query';
import { invalidateTransactionCache } from '../../_helpers/invalidateTransactionCache';

type Kind = 'ongoing' | 'per-year' | 'one-off';

export default function TxCreatePage() {
    const { kind } = useParams<{ kind: Kind }>();
    if (!['ongoing', 'per-year', 'one-off'].includes(kind)) throw new Error(tr("Unsupported kind: {0}", [kind]));

    const sp = useSearchParams();
    const isDuplicate = sp.get('duplicate') === '1';
    const initial = React.useMemo<TxInitial>(
        () => ({
            catId: sp.get('catId'),
            subId: sp.get('subId'),
            entryId: sp.get('entryId'),
            ...(isDuplicate && {
                amount: sp.get('amount') ?? undefined,
                dateIso: sp.get('date') ?? undefined,
                note: sp.get('note') ?? undefined,
            }),
        }),
        [sp, isDuplicate]
    );

    const { activeTeamId } = useMeContext();
    const router = useRouter();
    const qc = useQueryClient();

    const handleCreate = async (p: TxSubmitPayload) => {
        // console.info('[TX_LATEST] navigate home before POST', {
        //     at: new Date().toISOString(),
        //     kind,
        //     transactionDate: p.transactionDate,
        //     note: p.note,
        //     activeTeamId,
        // });
        router.replace('/');

        void (async () => {
            try {
                await createTransaction(kind, p);
                // console.info('[TX_LATEST] invalidate start', { at: new Date().toISOString(), activeTeamId });
                await invalidateTransactionCache(qc, activeTeamId);
                // console.info('[TX_LATEST] invalidate done', { at: new Date().toISOString(), activeTeamId });
                toast.success(tr("Transaction created"));
            } catch (e: unknown) {
                const err = e as { api?: { message?: string }; message?: string };
                // console.info('[TX_LATEST] create failed', { at: new Date().toISOString(), message: err.message });
                toast.error(err.api?.message ?? err.message ?? tr("Failed to create transaction"));
            }
        })();
    };

    return (
        <TxForm
            key={isDuplicate ? sp.toString() : kind}
            mode="create"
            kind={kind}
            initial={initial}
            isDuplicate={isDuplicate}
            onSubmit={handleCreate}
            submitLabel={tr("Add transaction")}
        />
    );
}
