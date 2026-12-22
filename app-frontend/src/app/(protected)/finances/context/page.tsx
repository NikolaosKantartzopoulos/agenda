'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function FinancesContextPage() {
    const {
        categories,
        subcategories,
        entries,
        loadingContext,
        hasLoadedOnce,
        error,
        refreshContext,
    } = useFinances();

    const data = React.useMemo(
        () => ({ categories, subcategories, entries }),
        [categories, subcategories, entries]
    );

    return (
        <main style={{ padding: '1rem', maxWidth: 960, margin: '0 auto' }}>
            <h1 style={{ marginBottom: '0.5rem' }}>{tr("Finances Context")}</h1>
            <p style={{ marginTop: 0, color: '#666' }}>

                {tr("Data shown is from")} <code>useFinancesContext()</code>  {tr("(backend-shaped DTOs).")}
            </p>

            <button
                onClick={() => void refreshContext()}
                disabled={loadingContext}
                style={{
                    padding: '8px 14px',
                    border: '1px solid #0a66c2',
                    background: '#0a66c2',
                    color: 'white',
                    borderRadius: 6,
                    cursor: 'pointer',
                    marginBottom: 16,
                }}
            >
                {loadingContext ? <LoadingSpinner inline size={16} /> : tr("Reload Context")}
            </button>

            {error && (
                <div
                    style={{
                        whiteSpace: 'pre-wrap',
                        padding: 12,
                        border: '1px solid #e57373',
                        background: '#ffebee',
                        borderRadius: 6,
                        marginBottom: 16,
                        color: '#b71c1c',
                    }}
                >
                    {error}
                </div>
            )}

            {!hasLoadedOnce && !loadingContext && !error && (
                <div
                    style={{
                        padding: 12,
                        border: '1px solid #f0c36d',
                        background: '#fff8e6',
                        borderRadius: 6,
                        marginBottom: 16,
                    }}
                >

                    {tr("Context hasn’t been loaded yet. Click “Reload Context” to fetch data.")}
                </div>
            )}

            {hasLoadedOnce && (
                <>
                    <CopyButton text={JSON.stringify(data)} />
                    <pre
                        style={{
                            padding: 12,
                            border: '1px solid #e0e0e0',
                            background: '#fafafa',
                            borderRadius: 6,
                            overflow: 'auto',
                            maxHeight: '70vh',
                        }}
                    >
            {JSON.stringify(data, null, 2)}
          </pre>
                </>
            )}
        </main>
    );
}

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = React.useState(false);
    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
        } catch {
            // ignore
        }
    };
    return (
        <button
            onClick={onCopy}
            style={{
                padding: '6px 10px',
                border: '1px solid #ccc',
                background: 'white',
                borderRadius: 6,
                cursor: 'pointer',
                marginBottom: 8,
            }}
            title={tr("Copy JSON to clipboard")}
        >
            {copied ? tr("Copied!") : tr("Copy JSON")}
        </button>
    );
}
