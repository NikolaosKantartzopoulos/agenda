'use client';

import { TableCell, TableSortLabel } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { cyclingRouteCellSx, healthTableSectionDividerSx } from '../../_utils/healthTableLayout';
import type { CyclingSortColumn } from '../_utils/cyclingListSort';
import type { SortDirection } from '../../_utils/healthListSort';

type Props = {
    column: CyclingSortColumn;
    label: string;
    align?: 'left' | 'right' | 'center';
    sortColumn: CyclingSortColumn;
    sortDirection: SortDirection;
    onSort: (column: CyclingSortColumn) => void;
    sectionStart?: boolean;
    /** Route column: single line, no wrap. */
    routeColumn?: boolean;
};

export default function CyclingSortableHeaderCell({
    column,
    label,
    align = 'left',
    sortColumn,
    sortDirection,
    onSort,
    sectionStart = false,
    routeColumn = false,
}: Props) {
    const active = sortColumn === column;

    return (
        <TableCell
            align={align}
            sortDirection={active ? sortDirection : false}
            sx={{
                py: 0.75,
                px: 1,
                whiteSpace: 'nowrap',
                ...(sectionStart ? healthTableSectionDividerSx : {}),
                ...(routeColumn ? cyclingRouteCellSx : {}),
            } as SxProps<Theme>}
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
