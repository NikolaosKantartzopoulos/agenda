'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Button, Typography } from '@mui/material';

type TeamEmailNoticeProps = {
    willEmail: boolean;
    disabled?: boolean;
    onToggle: () => void;
};

export function TeamEmailNotice({ willEmail, disabled, onToggle }: TeamEmailNoticeProps) {
    return (
        <Box sx={{ flexShrink: 0 }}>
            <Button
                type="button"
                size="small"
                variant={willEmail ? 'contained' : 'outlined'}
                color={willEmail ? 'primary' : 'inherit'}
                onClick={onToggle}
                disabled={disabled}
                sx={{
                    textTransform: 'none',
                    px: { xs: 1.5, md: 2.5 },
                    height: 40,
                    minHeight: 40,
                    borderRadius: '8px',
                    whiteSpace: 'nowrap',
                    color: willEmail ? undefined : 'text.secondary',
                    borderColor: willEmail ? undefined : 'divider',
                }}
            >

                {tr("Email")}
            </Button>
        </Box>
    );
}

export function TeamEmailSuppressedNote() {
    return (
        <Typography variant="body2" sx={{ mt: 0.5, flexShrink: 0, width: '100%', textAlign: 'center', color: 'warning.main' }}>

            {tr("Will NOT email team members")}
        </Typography>
    );
}
