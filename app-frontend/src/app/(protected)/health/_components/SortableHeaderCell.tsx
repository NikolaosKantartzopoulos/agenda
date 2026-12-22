'use client';

import { TableCell, TableSortLabel } from '@mui/material';
import type { HealthSortColumn, SortDirection } from '../_utils/healthListSort';
import { healthTableSectionDividerSx } from '../_utils/healthTableLayout';

type Props = {
    column: HealthSortColumn;
    label: string;
    align?: 'left' | 'right' | 'center';
    sortColumn: HealthSortColumn;
    sortDirection: SortDirection;
    onSort: (column: HealthSortColumn) => void;
    sectionStart?: boolean;
};

export default function SortableHeaderCell({
    column,
    label,
    align = 'left',
    sortColumn,
    sortDirection,
    onSort,
    sectionStart = false,
}: Props) {
    const active = sortColumn === column;

    return (
        <TableCell
            align={align}
            sortDirection={active ? sortDirection : false}
            sx={{
                whiteSpace: 'nowrap',
                ...(sectionStart ? healthTableSectionDividerSx : {}),
            }}
        >
            <TableSortLabel
                active={active}
                hideSortIcon={!active}
                direction={active ? sortDirection : 'asc'}
                onClick={() => onSort(column)}
                sx={{
                    lineHeight: 1.2,
                    '& .MuiTableSortLabel-icon': {
                        fontSize: '1.1rem',
                    },
                }}
            >
                {label}
            </TableSortLabel>
        </TableCell>
    );
}
