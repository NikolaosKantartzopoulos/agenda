export const contentBodyLineHeight = 1.55;
export const contentBodyInset = 1;

export const contentBodyFieldSx = {
    '& .MuiInputBase-root.MuiInputBase-multiline': {
        p: contentBodyInset,
        lineHeight: contentBodyLineHeight,
    },
    '& textarea.MuiInputBase-input': {
        p: 0,
        lineHeight: contentBodyLineHeight,
    },
} as const;

const markdownTableStyles = {
    '& table': {
        display: 'block',
        maxWidth: '100%',
        my: 1,
        overflowX: 'auto',
        borderCollapse: 'collapse',
        borderSpacing: 0,
        bgcolor: 'background.paper',
        color: 'text.primary',
    },
    '& th, & td': {
        px: 1,
        py: 0.5,
        border: '1px solid',
        borderColor: 'divider',
        textAlign: 'left',
        verticalAlign: 'top',
        whiteSpace: 'nowrap',
    },
    '& th': {
        bgcolor: 'action.hover',
        color: 'text.primary',
        fontWeight: 600,
    },
    '& tr:nth-of-type(even) td': {
        bgcolor: 'action.hover',
    },
} as const;

export const markdownBodySx = {
    '--app-current-text-size': 'var(--app-text-size)',
    color: 'text.primary',
    lineHeight: contentBodyLineHeight,
    p: contentBodyInset,
    minWidth: 0,
    overflowWrap: 'anywhere',
    '& :where(p, ul, ol, blockquote, pre, table, h1, h2, h3, h4, h5, h6)': { m: 0, mb: 1 },
    '& :where(:last-child)': { mb: 0 },
    '& :where(ul, ol)': { ps: 2.5 },
    '& :where(h1, h2, h3, h4, h5, h6)': { fontWeight: 600, lineHeight: 1.3 },
    '& blockquote': { ps: 1, borderInlineStart: '2px solid', borderColor: 'divider' },
    '& a': { color: 'primary.main', textDecoration: 'underline', textUnderlineOffset: '2px' },
    '& pre': { p: 1, overflowX: 'auto', bgcolor: 'action.hover', borderRadius: 0.5 },
    '& :not(pre) > code': { px: 0.4, py: 0.1, bgcolor: 'action.hover', borderRadius: 0.5 },
    ...markdownTableStyles,
    '& > :last-child': { mb: 0 },
} as const;
