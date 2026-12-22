import type { SxProps, Theme } from '@mui/material/styles';

export const routeHistoryTableSx: SxProps<Theme> = [
    {
        width: '100%',
        '& .MuiTableCell-root': {
            py: 1.35,
            px: 2,
            fontSize: '0.9375rem',
            borderColor: 'divider',
        },
        '& .MuiTableCell-head': {
            py: 1.5,
            fontSize: '0.8125rem',
            fontWeight: 700,
            letterSpacing: 0.2,
            whiteSpace: 'nowrap',
            color: '#0d47a1',
            bgcolor: '#e3f2fd',
            borderBottom: '2px solid #90caf9',
        },
        '& .MuiTableRow-root:nth-of-type(even)': {
            bgcolor: 'rgba(227, 242, 253, 0.25)',
        },
        '& .MuiTableRow-root:hover': {
            bgcolor: 'rgba(25, 118, 210, 0.1)',
        },
    },
    (theme) =>
        theme.applyStyles('dark', {
            '& .MuiTableCell-head': {
                color: '#90caf9',
                bgcolor: '#0d2744',
                borderBottom: '2px solid #1565c0',
            },
            '& .MuiTableRow-root:nth-of-type(even)': {
                bgcolor: 'rgba(144, 202, 249, 0.08)',
            },
            '& .MuiTableRow-root:hover': {
                bgcolor: 'rgba(144, 202, 249, 0.16)',
            },
        }),
];

export const routeSectionPaperSx: SxProps<Theme> = {
    width: '100%',
    p: { xs: 1.5, md: 2 },
    borderRadius: 2,
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: 'divider',
    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
};
