/** Shared height so toolbar buttons, date fields, and presets align on health list pages. */
export const HEALTH_TOOLBAR_CONTROL_HEIGHT = 36;

export const healthToolbarButtonSx = {
    minWidth: 'auto',
    height: HEALTH_TOOLBAR_CONTROL_HEIGHT,
    minHeight: HEALTH_TOOLBAR_CONTROL_HEIGHT,
    py: 0,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    boxSizing: 'border-box',
} as const;

export const healthToolbarIconButtonSx = {
    ...healthToolbarButtonSx,
    width: HEALTH_TOOLBAR_CONTROL_HEIGHT,
    px: 0,
    border: 1,
    borderColor: 'divider',
    borderRadius: 1,
} as const;

export const healthToolbarPresetButtonSx = {
    ...healthToolbarButtonSx,
    px: 1,
    fontSize: '0.75rem',
    lineHeight: 1.2,
} as const;

export const healthToolbarFieldSx = {
    width: { xs: '100%', sm: 144 },
    '& .MuiInputBase-root': {
        height: HEALTH_TOOLBAR_CONTROL_HEIGHT,
        minHeight: HEALTH_TOOLBAR_CONTROL_HEIGHT,
        boxSizing: 'border-box',
    },
    '& .MuiInputBase-input': {
        py: 0,
        fontSize: '0.875rem',
        height: '100%',
        boxSizing: 'border-box',
    },
    '& .MuiInputLabel-root': { fontSize: '0.8rem' },
} as const;
