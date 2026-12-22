'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import Input from '@/components/base-ui/Input';
import ColorInput from '@/components/base-ui/ColorInput';
import FormActionsBar from '@/components/forms/FormActionsBar';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { useMeContext } from '@/contexts/me-context';
import { useT } from '@/i18n/I18nProvider';

export default function UpdateSubcategoryPage() {
    const translate = useT();
    const router = useRouter();
    const params = useSearchParams();
    const { userContextData } = useMeContext();

    const {
        getSubcategoryById,
        updateSubcategory,
        deleteSubcategory,
        refreshContext,
        hasLoadedOnce,
        loadingContext,
    } = useFinances();

    const teamId = params.get('teamId') ?? '';
    const subcategoryId = params.get('subcategoryId') ?? '';

    // local ui state
    const [booting, setBooting] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // form state
    const [displayName, setDisplayName] = useState('');
    const [hexColor, setHexColor] = useState<string>('#1976d2');
    const [isDirty, setIsDirty] = useState(false);

    // entity from context
    const entity = getSubcategoryById(subcategoryId);

    // initial boot: ensure context is loaded once, then seed the form
    useEffect(() => {
        let cancelled = false;

        (async () => {
            if (!teamId || !subcategoryId) return;

            setBooting(true);
            setError(null);

            try {
                if (!hasLoadedOnce) {
                    await refreshContext();
                    if (cancelled) return;
                }

                const entry = getSubcategoryById(subcategoryId);
                if (entry) {
                    setDisplayName(entry.subcategoryDisplayName ?? '');
                    setHexColor(entry.subcategoryHexColor ?? '#1976d2');
                    setIsDirty(false);
                } else {
                    setError(tr("Subcategory not found."));
                }
            } catch (e: any) {
                setError(e?.message ?? tr("Failed to load subcategory"));
            } finally {
                if (!cancelled) setBooting(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [teamId, subcategoryId, hasLoadedOnce, refreshContext, getSubcategoryById]);

    const isValid = useMemo(() => displayName.trim().length > 0, [displayName]);

    const members = userContextData?.currentTeam?.teamMembers ?? [];
    const memberPalette = useMemo(
        () =>
            members
                .map((m) => ({
                    color: (m.primaryColorHex || '').trim(),
                    label: m.displayName || m.username,
                }))
                .filter((x) => /^#[0-9A-Fa-f]{6}$/.test(x.color)),
        [members]
    );

    const onBack = () => {
        const categoryId = entity?.categoryId ?? '';
        router.push(`/finances/subcategories/all?teamId=${teamId}&categoryId=${categoryId}`);
    };

    const onClear = () => {
        setDisplayName('');
        setIsDirty(true);
        setError(null);
    };

    const onReset = async () => {
        try {
            setError(null);
            setIsDirty(false);
            // Re-read from context (optionally force a refresh)
            const entry3 = getSubcategoryById(subcategoryId);
            if (entry3) {
                setDisplayName(entry3.subcategoryDisplayName ?? '');
                setHexColor(entry3.subcategoryHexColor ?? '#1976d2');
            } else {
                await refreshContext();
                const after = getSubcategoryById(subcategoryId);
                if (after) {
                    setDisplayName(after.subcategoryDisplayName ?? '');
                    setHexColor(after.subcategoryHexColor ?? '#1976d2');
                } else {
                    setError(tr("Subcategory not found."));
                }
            }
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to reset form"));
        }
    };

    const onUpdate = async () => {
        if (!isValid || !subcategoryId) return;
        setSaving(true);
        setError(null);
        try {
            await updateSubcategory(subcategoryId, {
                displayName: displayName.trim(),
                hexColor,
            });
            const categoryId = getSubcategoryById(subcategoryId)?.categoryId ?? entity?.categoryId ?? '';
            router.push(`/finances/subcategories/all?teamId=${teamId}&categoryId=${categoryId}`);
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to update subcategory"));
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!subcategoryId) return;
        setDeleting(true);
        setError(null);
        try {
            await deleteSubcategory(subcategoryId);
            const categoryId = entity?.categoryId ?? '';
            router.push(`/finances/subcategories/all?teamId=${teamId}&categoryId=${categoryId}`);
        } catch (e: any) {
            setError(e?.message ?? tr("Failed to delete subcategory"));
        } finally {
            setDeleting(false);
        }
    };

    if (!teamId || !subcategoryId) {
        return (
            <div style={{ padding: 24 }}>
                <p style={{ color: 'red' }}>

                    {tr("Missing")} <code>teamId</code>  {tr("or")} <code>subcategoryId</code>  {tr("in URL.")}
                </p>
            </div>
        );
    }

    if (booting || loadingContext) {
        return (
            <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
                <h1>{tr("Update subcategory")}</h1>
                <LoadingSpinner centered />
            </div>
        );
    }

    if (!entity) {
        return (
            <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
                <h1>{tr("Update subcategory")}</h1>
                <p style={{ color: 'red' }}>{tr("Subcategory not found.")}</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
            <h1>{tr("Update subcategory")}</h1>

            {/* Inline error banner */}
            {error && <p style={{ color: 'red', marginTop: 8, marginBottom: 12 }}>{error}</p>}

            <form
                onChange={() => setIsDirty(true)}
                onSubmit={(e) => e.preventDefault()}
            >
                {/* Category (read-only display) */}
                <div className="form-group">
                    <label className="form-label">{tr("category")}</label>
                    <div
                        className="form-input"
                        style={{ display: 'flex', alignItems: 'center', height: 40 }}
                    >
            <span style={{ opacity: 0.8 }}>
              {entity.categoryDisplayName ?? entity.categoryId}
            </span>
                    </div>
                </div>

                <Input
                    label="name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={translate('finances.subcategoryNameExample')}
                />

                <ColorInput
                    id="color"
                    name="color"
                    label="color"
                    value={hexColor}
                    onChange={(e) => setHexColor(e.target.value)}
                />

                {/* Team members palette (ONLY members; selecting also fills the name) */}
                {memberPalette.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                        <div
                            style={{
                                fontSize: 12,
                                opacity: 0.8,
                                marginBottom: 6,
                                textTransform: 'none',
                            }}
                        >

                            {tr("quick pick from team members")}
                        </div>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                gap: 12,
                            }}
                        >
                            {memberPalette.map(({ color, label }) => {
                                const selected = hexColor.toLowerCase() === color.toLowerCase();
                                return (
                                    <button
                                        key={`${color}-${label}`}
                                        type="button"
                                        onClick={() => {
                                            setHexColor(color);
                                            setDisplayName(label);
                                        }}
                                        title={label}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            padding: 8,
                                            borderRadius: 6,
                                            border: `1px solid ${
                                                selected ? 'var(--mui-palette-primary-main)' : '#ddd'
                                            }`,
                                            background: 'transparent',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                        }}
                                    >
                    <span
                        aria-hidden
                        style={{
                            width: 28,
                            height: 22,
                            borderRadius: 6,
                            border: `1px solid ${
                                selected ? 'var(--mui-palette-primary-main)' : '#ddd'
                            }`,
                            background: color,
                            flex: '0 0 28px',
                        }}
                    />
                                        <span
                                            style={{
                                                fontSize: 14,
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                textTransform: 'none',
                                            }}
                                        >
                      {label}
                    </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: 12 }}>
                    <FormActionsBar
                        mode="update"
                        isValid={isValid}
                        isDirty={isDirty}
                        loading={saving}
                        deleteLoading={deleting}
                        onBack={onBack}
                        onReset={onReset}
                        onUpdate={onUpdate}
                        onDelete={confirmDelete}
                        onClear={onClear}
                        dashboardHref={`/finances/subcategories/all?teamId=${teamId}&categoryId=${entity.categoryId}`}
                        deleteConfirmTitle="Delete subcategory"
                        deleteConfirmMessage={
                            <>

                                {tr("This will permanently delete")} <b>{entity.subcategoryDisplayName}</b>{tr(". This cannot be undone.")}
                            </>
                        }
                    />
                </div>
            </form>
        </div>
    );
}
