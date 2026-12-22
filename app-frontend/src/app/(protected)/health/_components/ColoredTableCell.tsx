'use client';

import { TableCell, type TableCellProps } from '@mui/material';
import type { CellStyle } from '../_utils/healthColors';
import { cellSx } from '../_utils/healthColors';
import { healthTableSectionDividerSx } from '../_utils/healthTableLayout';

type Props = TableCellProps & {
    colorStyle?: CellStyle;
    sectionStart?: boolean;
};

export default function ColoredTableCell({
    colorStyle,
    sectionStart = false,
    sx,
    children,
    ...rest
}: Props) {
    const dividerSx = sectionStart ? healthTableSectionDividerSx : {};
    const mergedSx = colorStyle
        ? [cellSx(colorStyle), dividerSx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]
        : [dividerSx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])];

    return (
        <TableCell sx={mergedSx} {...rest}>
            {children}
        </TableCell>
    );
}
