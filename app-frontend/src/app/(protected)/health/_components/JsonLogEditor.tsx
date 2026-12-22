'use client';

import { translate as tr } from '@/i18n/translate';
import { parseLlmJson } from '@/lib/llmOutput';
import * as React from 'react';
import type { ReactNode } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';

type Props = {
    title?: string;
    /** Rendered to the right of the title (e.g. preset fill buttons). */
    titleActions?: ReactNode;
    initialJson: string;
    /** When `version` changes, replaces editor content (e.g. after applying a preset). */
    appliedJson?: { version: number; text: string } | null;
    submitLabel: string;
    copyExample?: { label: string; text: string };
    /** Outlined control placed immediately left of the submit button (e.g. LLM helper). */
    submitLeading?: ReactNode;
    onSubmit: (parsed: unknown) => Promise<void>;
    loading?: boolean;
    error?: string | null;
};

export default function JsonLogEditor({
    title,
    titleActions,
    initialJson,
    appliedJson,
    submitLabel,
    copyExample,
    submitLeading,
    onSubmit,
    loading = false,
    error = null,
}: Props) {
    const [jsonText, setJsonText] = React.useState(initialJson);
    const [parseError, setParseError] = React.useState<string | null>(null);
    const [copiedExample, setCopiedExample] = React.useState(false);
    const dirtyRef = React.useRef(false);
    const lastAppliedInitialRef = React.useRef(initialJson);

    React.useEffect(() => {
        if (initialJson === lastAppliedInitialRef.current) return;
        const prev = lastAppliedInitialRef.current;
        lastAppliedInitialRef.current = initialJson;
        const wasPlaceholder = !prev || prev === '{}';
        if (!dirtyRef.current || wasPlaceholder) {
            setJsonText(initialJson);
            if (wasPlaceholder) dirtyRef.current = false;
        }
    }, [initialJson]);

    React.useEffect(() => {
        if (appliedJson == null) return;
        setJsonText(appliedJson.text);
        dirtyRef.current = false;
        lastAppliedInitialRef.current = appliedJson.text;
        setParseError(null);
    }, [appliedJson?.version, appliedJson?.text]);

    const handleSubmit = async () => {
        setParseError(null);
        try {
            const parsed = parseLlmJson(jsonText);
            await onSubmit(parsed);
        } catch (e: unknown) {
            setParseError(e instanceof Error ? e.message : tr("Invalid JSON"));
        }
    };

    const handleCopyExample = async () => {
        if (!copyExample) return;
        setParseError(null);
        try {
            await navigator.clipboard.writeText(copyExample.text);
            setCopiedExample(true);
            window.setTimeout(() => setCopiedExample(false), 1800);
        } catch (e: unknown) {
            setParseError(e instanceof Error ? e.message : tr("Could not copy JSON"));
        }
    };

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: { xs: 1, sm: 2 } }}>
            <Box sx={{ maxWidth: 900, width: '100%' }}>
                <Stack spacing={2}>
                    {title || titleActions != null ? (
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            useFlexGap
                            sx={{
                                alignItems: { xs: 'stretch', sm: 'center' },
                                justifyContent: 'space-between',
                                gap: 1,
                            }}
                        >
                            {title ? (
                                <Typography variant="body1" sx={{ mb: 0 }}>
                                    {title}
                                </Typography>
                            ) : null}
                            {titleActions != null ? (
                                <Box sx={{ width: { xs: '100%', sm: title ? 'auto' : '100%' } }}>{titleActions}</Box>
                            ) : null}
                        </Stack>
                    ) : null}

                    {(error || parseError) && (
                        <Alert severity="error">{parseError || error}</Alert>
                    )}

                    <Box sx={{ position: 'relative' }}>
                        <TextField
                            multiline
                            minRows={18}
                            maxRows={40}
                            value={jsonText}
                            onChange={(e) => {
                                dirtyRef.current = true;
                                setJsonText(e.target.value);
                            }}
                            slotProps={{
                                input: {
                                    sx: {
                                        fontFamily: 'monospace',
                                        fontSize: '0.85rem',
                                        '& textarea': {
                                            pt: 5,
                                            pr: { xs: 1, sm: copyExample || submitLeading ? 42 : 14 },
                                        },
                                    },
                                },
                            }}
                            fullWidth
                        />
                        <Stack
                            direction="row"
                            spacing={0.75}
                            sx={{
                                position: 'absolute',
                                top: 12,
                                right: 12,
                                zIndex: 1,
                            }}
                        >
                            {copyExample ? (
                                <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<ContentCopyOutlinedIcon />}
                                    onClick={handleCopyExample}
                                    disabled={loading}
                                    sx={{ minWidth: 118, bgcolor: 'background.paper' }}
                                >
                                    {copiedExample ? tr("Copied") : copyExample.label}
                                </Button>
                            ) : null}
                            {submitLeading}
                            <Button
                                size="small"
                                variant="contained"
                                startIcon={<SaveOutlinedIcon />}
                                onClick={handleSubmit}
                                disabled={loading}
                                sx={{ minWidth: 104 }}
                            >
                                {loading ? tr("Saving…") : submitLabel}
                            </Button>
                        </Stack>
                    </Box>
                </Stack>
            </Box>
        </Box>
    );
}
