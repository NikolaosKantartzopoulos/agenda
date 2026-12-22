'use client';

import { translate as tr } from '@/i18n/translate';
import React, { useMemo, useState } from 'react';
import { CircularProgress, IconButton, TextField, Tooltip } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import toast from 'react-hot-toast';
import { apiFetch } from '@/lib/apiFetch';

type HttpMethod = 'PATCH' | 'PUT' | 'POST';

export type EditableHeaderProps = {
    level?: 1 | 2;
    value: string;
    updateUrl: string | URL;
    method?: HttpMethod;
    paramName?: string;
    extraBody?: Record<string, unknown>;
    onSaved?: (newValue: string) => void | Promise<void>;
    disabled?: boolean;
    minLength?: number;
    maxLength?: number;
    validate?: (val: string) => string | null;
    editAriaLabel?: string;
    right?: React.ReactNode;
    headers?: HeadersInit;
    buildBody?: (newValue: string) => unknown;
    /** When set, API failures show inline on the field instead of a toast. */
    mapSaveError?: (err: unknown) => string | null;
};

export default function EditableHeader({
                                           level = 2,
                                           value,
                                           updateUrl,
                                           method = 'PATCH',
                                           paramName = 'name',
                                           extraBody,
                                           onSaved,
                                           disabled,
                                           minLength = 1,
                                           maxLength = 64,
                                           validate,
                                           editAriaLabel = tr("Edit title"),
                                           right,
                                           headers,
                                           buildBody,
                                           mapSaveError,
                                       }: Readonly<EditableHeaderProps>) {
    const [editing, setEditing] = useState(false);
    const [text, setText] = useState(value);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState<string | null>(null);

    const TitleTag = useMemo(() => (level === 1 ? 'h1' : 'h2'), [level]);

    React.useEffect(() => { if (!editing) setText(value); }, [value, editing]);

    const start = () => { if (!disabled) { setText(value); setErr(null); setEditing(true); } };
    const cancel = () => { setText(value); setErr(null); setEditing(false); };

    const runValidation = (val: string) => {
        const v = val.trim();
        if (v.length < minLength) return tr("Minimum length is {0}", [minLength]);
        if (v.length > maxLength) return tr("Maximum length is {0}", [maxLength]);
        if (validate) return validate(v);
        return null;
    };

    const save = async () => {
        const trimmed = text.trim();
        const vErr = runValidation(trimmed);
        if (vErr) return setErr(vErr);
        if (trimmed === value) return setEditing(false);

        setSaving(true);
        setErr(null);
        try {
            const body = buildBody ? buildBody(trimmed) : { [paramName]: trimmed, ...(extraBody ?? {}) };
            await apiFetch(updateUrl, {
                method,
                headers: { 'Content-Type': 'application/json', ...(headers || {}) },
                body: JSON.stringify(body),
            });
            toast.success(tr("Updated"));
            setEditing(false);
            await onSaved?.(trimmed);
        } catch (e: unknown) {
            const mapped = mapSaveError?.(e);
            if (mapped) {
                setErr(mapped);
            } else {
                const message = e instanceof Error ? e.message : tr("Could not update");
                toast.error(message);
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                width: '100%',
                color: 'var(--color-text)',
                justifyContent: 'flex-start', // <- don't center the row
            }}
        >
            {!editing ? (
                <TitleTag style={{ margin: 0, flex: 1, color: 'var(--color-text)' }}>
                    {value}
                </TitleTag>
            ) : (
                // Keep input and actions in the same row; align them vertically
                (<div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                    <TextField
                        fullWidth
                        size="small"
                        value={text}
                        autoFocus
                        error={!!err}
                        helperText={err ?? undefined}  // <- render helper only when there's an error
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') { e.preventDefault(); void save(); }
                            if (e.key === 'Escape') { e.preventDefault(); cancel(); }
                        }}
                        sx={{
                            '& .MuiInputBase-root': {
                                backgroundColor: 'var(--color-input-bg)',
                                color: 'var(--color-text)',
                                borderRadius: '8px',
                                height: 40, // <- consistent control height
                            },
                            '& .MuiInputBase-input': { color: 'var(--color-text)', padding: '8px 12px' },
                            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-input-border)' },
                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-input-border)' },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--color-primary)' },
                            '& .MuiFormHelperText-root': { color: 'var(--color-error)', marginLeft: 0, marginTop: 4 },
                        }}
                        slotProps={{
                            htmlInput: { maxLength }
                        }}
                    />
                    {saving ? (
                        <CircularProgress size={20} />
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Tooltip title={tr("Save")}>
                                <IconButton
                                    aria-label={tr("Save")}
                                    size="small"
                                    onClick={save}
                                    sx={{
                                        color: 'var(--color-text)',
                                        '&:hover': { backgroundColor: 'var(--color-submenu-bg)' },
                                        p: '4px', // compact, but keeps a good hit area,
                                        width: 32,
                                    }}
                                >
                                    <CheckIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title={tr("Cancel")}>
                                <IconButton
                                    aria-label={tr("Cancel")}
                                    size="small"
                                    onClick={cancel}
                                    sx={{
                                        color: 'var(--color-text)',
                                        '&:hover': { backgroundColor: 'var(--color-submenu-bg)' },
                                        p: '4px',
                                        width: 32
                                    }}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </div>
                    )}
                </div>)
            )}
            {/* Right-most (when not editing) */}
            {!editing && !disabled && (
                <Tooltip title={editAriaLabel}>
                    <IconButton
                        aria-label={editAriaLabel}
                        size="small"
                        onClick={start}
                        sx={{
                            ml: 'auto', // push far right
                            color: 'var(--color-text)',
                            '&:hover': { backgroundColor: 'var(--color-submenu-bg)' },
                            width: 32
                        }}
                    >
                        <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            )}
            {right && <div style={{ marginLeft: 6 }}>{right}</div>}
        </div>
    );
}
