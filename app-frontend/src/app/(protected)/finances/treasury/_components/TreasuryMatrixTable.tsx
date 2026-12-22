'use client';

import { formatDate as formatDisplayDate } from '@/lib/ui/formatDateTime';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { contrastTextColor } from '@/lib/ui/contrast';

/** Types aligned with TreasuryMatrixDto */
export type UUID = string;

export type ColumnMeta = {
    accountId: UUID;
    displayName: string;
    currencyCode: string;
    ownerUsername?: string | null;
    ownerPrimaryColorHex?: string | null;
};

export type MatrixRow = {
    keyDate?: string | null;
    keyYear?: number | null;
    valuesByAccount: Record<UUID, number>;
    rowTotal: number;
};

export type ViewMode = 'dates' | 'year'; // 'year' = yearly averages

type Props = {
    columns: ColumnMeta[];
    rows: MatrixRow[];
    viewMode: ViewMode;
    onRowClick?: (row: MatrixRow) => void;
    /** Fixed pixel width for the bar graph column */
    graphWidthPx?: number; // default 220
    /** Optional: format date (defaults to el-GR DD/MM/YYYY) */
    formatDate?: (iso: string) => string;
    /** Optional: format money (defaults to € locale) */
    formatMoney?: (num: number) => string;
};

/* helpers */

function defaultFormatMoney(num2: number) {
    try {
        return new Intl.NumberFormat(intlLocale(), {
            style: 'currency',
            currency: 'EUR',
            maximumFractionDigits: 0,
        }).format(num2);
    } catch {
        return `€${Math.round(num2).toLocaleString(intlLocale())}`;
    }
}

/** red (0) -> green (1) */
function barColorForRatio(ratio: number) {
    const clamp = Math.max(0, Math.min(1, ratio));
    // Interpolate hue: 0 (red) → 120 (green)
    const hue = Math.round(120 * clamp);
    // Slightly stronger color so it reads well
    return `hsl(${hue}, 65%, 45%)`;
}

/* Small owner color square */
function OwnerDot({ color }: { color?: string | null }) {
    if (!color) return <span style={{ display: 'inline-block', width: 10, height: 10, marginRight: 6 }} />;
    return (
        <span
            style={{
                display: 'inline-block',
                width: 10,
                height: 10,
                marginRight: 6,
                borderRadius: 3,
                backgroundColor: color,
                border: '1px solid rgba(0,0,0,0.2)',
                verticalAlign: 'middle',
            }}
        />
    );
}

/* component */

export default function TreasuryMatrixTable({
                                                columns,
                                                rows,
                                                viewMode,
                                                onRowClick,
                                                graphWidthPx = 220,
                                                formatDate = formatDisplayDate,
                                                formatMoney = defaultFormatMoney,
                                            }: Props) {
    const maxTotal = React.useMemo(
        () => Math.max(0, ...rows.map((r) => Number(r.rowTotal) || 0)),
        [rows]
    );

    return (
        <div
            data-table-scroll
            style={{
                width: '100%',
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
                border: '1px solid var(--mui-palette-divider, #e0e0e0)',
                borderRadius: 8,
            }}
        >
            <table
                style={{
                    width: '100%',
                    borderCollapse: 'separate',
                    borderSpacing: 0,
                    minWidth: 720, // keep layout tidy; container will scroll on small screens
                }}
            >
                <thead>
                <tr
                    style={{
                        background: 'var(--mui-palette-action-hover, #f7f7f7)',
                        textAlign: 'left',
                    }}
                >
                    <th style={thSx}>{tr("Date")}</th>
                    <th style={thSx}>{tr("Total")}</th>
                    <th style={{ ...thSx, width: graphWidthPx }}>{tr("Graph")}</th>
                    {columns.map((c) => (
                        <th key={c.accountId} style={thSx}>
                            <OwnerDot color={c.ownerPrimaryColorHex} />
                            {c.displayName}
                        </th>
                    ))}
                </tr>
                </thead>

                <tbody>
                {rows.map((row, idx) => {
                    const clickable = viewMode !== 'year' && !!onRowClick;
                    const ratio = maxTotal > 0 ? (row.rowTotal / maxTotal) : 0;
                    const barWidth = Math.round((graphWidthPx - 4) * ratio); // small padding
                    const col = barColorForRatio(ratio);

                    return (
                        <tr
                            key={idx}
                            onClick={clickable ? () => onRowClick!(row) : undefined}
                            style={{
                                cursor: clickable ? 'pointer' : 'default',
                                transition: 'background-color 120ms ease',
                            }}
                        >
                            <td style={tdLeftSx}>
                                {viewMode === 'year'
                                    ? tr("{0} (avg)", [row.keyYear])
                                    : (row.keyDate ? formatDate(row.keyDate) : '—')}
                            </td>

                            <td
                                style={{
                                    ...tdRightSx,
                                    fontWeight: 700,
                                    color: contrastTextColor(col),
                                    backgroundColor: col,
                                }}
                                title={String(row.rowTotal)}
                            >
                                {formatMoney(row.rowTotal)}
                            </td>

                            <td style={{ ...tdSx, padding: '6px 8px' }}>
                                <div
                                    style={{
                                        height: '1.25rem',
                                        width: `${barWidth}px`,
                                        backgroundColor: col,
                                        borderRadius: 4,
                                    }}
                                />
                            </td>

                            {columns.map((c) => {
                                const value = row.valuesByAccount[c.accountId] ?? 0;
                                return (
                                    <td key={c.accountId} style={tdRightSx}>
                                        {formatMoney(value)}
                                    </td>
                                );
                            })}
                        </tr>
                    );
                })}
                </tbody>
            </table>
        </div>
    );
}

/* inline styles */

const thSx: React.CSSProperties = {
    padding: '10px 12px',
    fontWeight: 700,
    fontSize: 13,
    borderBottom: '1px solid var(--mui-palette-divider, #e0e0e0)',
    whiteSpace: 'nowrap',
};

const tdSx: React.CSSProperties = {
    padding: '8px 12px',
    borderBottom: '1px solid var(--mui-palette-divider, #eee)',
    fontSize: 13,
};

const tdLeftSx: React.CSSProperties = {
    ...tdSx,
    textAlign: 'left',
};

const tdRightSx: React.CSSProperties = {
    ...tdSx,
    textAlign: 'right',
    whiteSpace: 'nowrap',
};
