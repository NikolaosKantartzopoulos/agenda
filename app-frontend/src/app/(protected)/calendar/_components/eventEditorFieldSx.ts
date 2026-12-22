import { contentBodyFieldSx } from '@/lib/ui/markdownStyles';

const borderlessFieldSx = {
    '& .MuiInputBase-root': {
        '&:before, &:after': { display: 'none' },
    },
    '& .MuiOutlinedInput-notchedOutline': { display: 'none' },
    '& .MuiInputBase-root.Mui-focused': {
        backgroundColor: 'transparent',
    },
} as const;

export const eventTitleFieldSx = {
    ...borderlessFieldSx,
    '& .MuiInputBase-root': {
        py: 0,
        '&:before, &:after': { display: 'none' },
    },
    '& .MuiInputBase-input': {
        fontSize: '0.95rem',
        lineHeight: 1.35,
        py: 0.5,
        px: 0,
    },
} as const;

export const eventNoteFieldSx = {
    ...borderlessFieldSx,
    ...contentBodyFieldSx,
} as const;

export const eventBorderlessInputProps = {
    disableUnderline: true,
} as const;
