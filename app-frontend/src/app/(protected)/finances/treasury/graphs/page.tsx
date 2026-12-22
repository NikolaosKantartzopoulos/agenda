'use client';

import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import CheckIcon from '@mui/icons-material/Check';
import HeightOutlinedIcon from '@mui/icons-material/HeightOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import WidthFullOutlinedIcon from '@mui/icons-material/WidthFullOutlined';
import { useQuery } from '@tanstack/react-query';
import { useId, useState } from 'react';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { translate as tr } from '@/i18n/translate';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';
import { fetchTreasuryMatrixByDates, fetchTreasuryYearlyAverages } from '../../_api/treasury-client';
import FinancesPageShell from '../../_components/FinancesPageShell';
import type { TreasuryMatrixMode, TreasuryMatrixRow } from '../../_types/treasury-types';
import useTreasuryViewMode from '../_hooks/useTreasuryViewMode';
import TreasuryGraphs from './_components/TreasuryGraphs';
import TreasuryGraphRangeControl, { type TreasuryGraphRange } from './_components/TreasuryGraphRangeControl';

export default function TreasuryGraphsPage() {
    const { activeTeamId } = useMeContext();
    const [mode] = useTreasuryViewMode();
    const [fullWidth, setFullWidth] = useStoredBooleanPreference(PREF_KEYS.financesTreasuryGraphFullWidth, false);
    const [fullHeight, setFullHeight] = useStoredBooleanPreference(PREF_KEYS.financesTreasuryGraphFullHeight, false);
    const [settingsAnchor, setSettingsAnchor] = useState<HTMLElement | null>(null);
    const [rangeSelection, setRangeSelection] = useState<{
        teamId: string;
        mode: TreasuryMatrixMode;
        range: TreasuryGraphRange;
    } | null>(null);
    const settingsMenuId = useId();
    const settingsOpen = Boolean(settingsAnchor);
    const { data, isPending, isError, error } = useQuery({
        queryKey: ['finances', 'treasury', 'matrix', activeTeamId, mode],
        queryFn: () => mode === 'DATES' ? fetchTreasuryMatrixByDates() : fetchTreasuryYearlyAverages(),
        enabled: Boolean(activeTeamId),
        staleTime: 0,
    });
    const isYearly = mode === 'YEARLY_AVERAGES';
    const periodKey = (row: TreasuryMatrixRow) => isYearly ? String(row.keyYear ?? '') : (row.keyDate ?? '');
    const periods = data?.rows.map(periodKey).filter(Boolean).sort() ?? [];
    const selectedRange = rangeSelection?.teamId === activeTeamId && rangeSelection?.mode === mode
        ? rangeSelection.range
        : null;
    const inRange = (period: string) => !selectedRange || (period >= selectedRange.from && period <= selectedRange.to);
    const selectedPeriods = selectedRange ? periods.filter(inRange) : [];
    const range = selectedPeriods.length
        ? { from: selectedPeriods[0], to: selectedPeriods[selectedPeriods.length - 1] }
        : null;
    const graphData = data && range ? { ...data, rows: data.rows.filter((row) => inRange(periodKey(row))) } : data;

    return (
        <FinancesPageShell
            title={tr("Treasury graphs")}
            titleIcon={<BarChartOutlinedIcon color="primary" fontSize="small" />}
            maxWidth={1200}
            fullWidth={fullWidth}
            actions={
                <>
                    {activeTeamId && periods.length > 1 && (
                        <TreasuryGraphRangeControl
                            key={`${activeTeamId}:${mode}`}
                            periods={periods}
                            isYearly={isYearly}
                            range={range}
                            onChange={(next) => setRangeSelection(next ? { teamId: activeTeamId, mode, range: next } : null)}
                        />
                    )}
                    <Tooltip title={tr("Settings")}>
                        <IconButton
                            size="small"
                            aria-label={tr("Settings")}
                            aria-haspopup="menu"
                            aria-controls={settingsOpen ? settingsMenuId : undefined}
                            aria-expanded={settingsOpen}
                            onClick={(event) => setSettingsAnchor(event.currentTarget)}
                        >
                            <SettingsOutlinedIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Menu
                        anchorEl={settingsAnchor}
                        open={settingsOpen}
                        onClose={() => setSettingsAnchor(null)}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                        slotProps={{ list: { id: settingsMenuId, 'aria-label': tr("Settings") } }}
                    >
                        <MenuItem
                            role="menuitemcheckbox"
                            aria-checked={fullWidth}
                            onClick={() => {
                                setSettingsAnchor(null);
                                setFullWidth((value) => !value);
                            }}
                        >
                            <ListItemIcon><WidthFullOutlinedIcon fontSize="small" /></ListItemIcon>
                            <ListItemText disableTypography sx={{ mr: 2 }}>{tr("Full width")}</ListItemText>
                            <CheckIcon fontSize="small" sx={{ visibility: fullWidth ? 'visible' : 'hidden' }} />
                        </MenuItem>
                        <MenuItem
                            role="menuitemcheckbox"
                            aria-checked={fullHeight}
                            onClick={() => {
                                setSettingsAnchor(null);
                                setFullHeight((value) => !value);
                            }}
                        >
                            <ListItemIcon><HeightOutlinedIcon fontSize="small" /></ListItemIcon>
                            <ListItemText disableTypography sx={{ mr: 2 }}>{tr("Full height")}</ListItemText>
                            <CheckIcon fontSize="small" sx={{ visibility: fullHeight ? 'visible' : 'hidden' }} />
                        </MenuItem>
                    </Menu>
                </>
            }
        >
            {!activeTeamId ? (
                <Typography>{tr("No active team selected.")}</Typography>
            ) : isPending ? (
                <LoadingSpinner centered />
            ) : isError ? (
                <Typography color="error">{error?.message || tr("Failed to load treasury data.")}</Typography>
            ) : graphData?.rows.length ? (
                <TreasuryGraphs data={graphData} fullHeight={fullHeight} />
            ) : (
                <Typography>{tr("No data yet.")}</Typography>
            )}
        </FinancesPageShell>
    );
}
