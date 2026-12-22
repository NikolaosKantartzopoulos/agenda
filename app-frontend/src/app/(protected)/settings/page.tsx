'use client';

import { translate as tr } from '@/i18n/translate';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Box, Card, Alert, Button, FormControlLabel, MenuItem, Popover, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { blue, deepPurple, pink, teal } from '@mui/material/colors';
import type { Theme } from '@mui/material/styles';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';

import { useI18n } from '@/i18n/I18nProvider';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { NAVBAR_LINK_OPTIONS, navbarLinkIcons, useNavbarPreferences } from '@/components/navbar/useNavbarPreferences';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';
import { setTypographySize, typographyOptions, useTypographyPreferences } from '@/lib/prefs/useTypographyPreferences';

type EmailPreferences = {
    newEventEmailEnabled: boolean;
    scheduleChangeEmailEnabled: boolean;
    weeklyAgendaEmailEnabled: boolean;
    tomorrowUpdatesEmailEnabled: boolean;
    dailyEventsEmailEnabled: boolean;
    dailyEventsEmailHour: number;
};
const emailOptions = [
    { key: 'newEventEmailEnabled', get label() { return tr("New events"); }, get description() { return emphasize(tr("When someone else **creates an event** in one of your teams.")); } },
    { key: 'scheduleChangeEmailEnabled', get label() { return tr("Event time changes"); }, get description() { return emphasize(tr("When someone else changes an event’s **start or end time** in one of your teams.")); } },
    { key: 'weeklyAgendaEmailEnabled', get label() { return tr("Weekly agenda"); }, get description() { return emphasize(tr("**Sunday at 23:00** Athens time: **next week’s events** across all your teams.")); } },
    { key: 'tomorrowUpdatesEmailEnabled', get label() { return tr("Tomorrow’s updates"); }, get description() { return emphasize(tr("**Monday–Saturday at 23:00** Athens time: tomorrow’s events **created or updated** since Sunday at 23:00.")); } },
    { key: 'dailyEventsEmailEnabled', get label() { return tr("Today’s upcoming events"); }, get description() { return emphasize(tr("Events **still to start today** across all your teams, at the **hour you choose** below.")); } },
] as const;
const emailPreferencesUrl = `${API_BASE}/v1/auth/me/email-notifications`;

const headingSx = { fontWeight: 700, lineHeight: 1.25 };

function sectionHeadingSx(accent: { 800: string; 300: string }) {
    return (theme: Theme) => ({
        ...headingSx,
        color: accent[800],
        ...theme.applyStyles('dark', { color: accent[300] }),
    });
}

function emphasize(message: string) {
    return message.split('**').map((part, index) => (
        index % 2 === 0 ? part : (
            <Box key={index} component="strong" sx={{ color: 'text.primary', fontWeight: 700 }}>
                {part}
            </Box>
        )
    ));
}

const descriptionSx = { lineHeight: 1.35 };
const inlineSectionSx = {
    display: 'grid',
    gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 2fr) minmax(0, 3fr)' },
    alignItems: 'center',
    columnGap: 2,
    rowGap: 1,
};
const switchRowSx = {
    m: 0,
    gap: 1,
    justifyContent: 'space-between',
    minHeight: 36,
    overflowWrap: 'anywhere',
    '& .MuiSwitch-root': { flexShrink: 0 },
};
const [textSizeOption, headerSizeOption, smallTextSizeOption] = typographyOptions;

function TypographySizePicker({ id, label, option, value }: {
    id: string;
    label: string;
    option: (typeof typographyOptions)[number];
    value: string;
}) {
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const { defaultSize, sizes, key } = option;
    const defaultLabel = tr("{0} px (Default)", [defaultSize]);
    const pickerId = `${id}-picker`;
    const open = Boolean(anchor);

    function selectSize(size: string) {
        setTypographySize(key, size);
        setAnchor(null);
    }

    return (
        <>
            <Button
                id={id}
                type="button"
                variant="outlined"
                color="inherit"
                fullWidth
                endIcon={<ArrowDropDownIcon />}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? pickerId : undefined}
                onClick={(event) => setAnchor(event.currentTarget)}
                sx={(theme) => ({
                    minHeight: 44,
                    minWidth: 0,
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    borderColor: 'divider',
                    textAlign: 'start',
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    [theme.breakpoints.down('sm')]: {
                        px: 0.75,
                        '& .MuiButton-endIcon': {
                            flexShrink: 0,
                            mx: 0,
                            '& > svg': { fontSize: 16 },
                        },
                    },
                })}
            >
                <Box component="span" sx={{ lineHeight: 1.25 }}>
                    <Box component="span" sx={{ display: 'block', color: 'text.secondary' }}>{label}</Box>
                    {value === defaultSize ? defaultLabel : tr("{0} px", [value])}
                </Box>
            </Button>
            <Popover
                open={open}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                slotProps={{
                    paper: {
                        id: pickerId,
                        role: 'dialog',
                        'aria-label': label,
                        'aria-modal': true,
                        sx: {
                            mt: 0.5,
                            p: 1,
                            display: 'grid',
                            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                            gridTemplateRows: 'repeat(4, minmax(44px, auto))',
                            width: 252,
                            gap: 0.5,
                            '--app-text-size': `${textSizeOption.defaultSize}px`,
                        },
                    },
                }}
            >
                {sizes.map((size) => {
                    const selected = size === value;
                    return (
                        <Button
                            key={size}
                            type="button"
                            autoFocus={selected}
                            aria-pressed={selected}
                            aria-label={size === defaultSize ? defaultLabel : tr("{0} px", [size])}
                            variant={selected ? 'contained' : 'outlined'}
                            color={selected ? 'primary' : 'inherit'}
                            disableElevation
                            onClick={() => selectSize(size)}
                            sx={{
                                minWidth: 0,
                                p: 0,
                                borderColor: 'divider',
                                fontWeight: selected ? 700 : 500,
                                '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 1 },
                            }}
                        >
                            {size}
                        </Button>
                    );
                })}
                <Button
                    type="button"
                    onClick={() => selectSize(defaultSize)}
                    sx={{
                        gridColumn: '1 / -1',
                        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 1 },
                    }}
                >
                    {defaultLabel}
                </Button>
            </Popover>
        </>
    );
}

export default function SettingsPage() {
    const { language, setLanguage } = useI18n();
    const { visibility, setLinkVisible } = useNavbarPreferences();
    const { textSize, headerSize, smallTextSize } = useTypographyPreferences();
    const [emailPreferences, setEmailPreferences] = useState<EmailPreferences | null>(null);
    const [emailError, setEmailError] = useState<string | null>(null);
    const [savingEmail, setSavingEmail] = useState(false);

    async function loadEmailPreferences(signal?: AbortSignal) {
        setEmailError(null);
        try {
            const preferences = await moduleFetch<EmailPreferences>(emailPreferencesUrl, { signal });
            setEmailPreferences(preferences);
        } catch (error) {
            if (!signal?.aborted) setEmailError(error instanceof Error ? error.message : tr("Could not load email settings"));
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        void loadEmailPreferences(controller.signal);
        return () => controller.abort();
    }, []);

    async function saveEmailPreferences(preferences: EmailPreferences) {
        setSavingEmail(true);
        try {
            const saved = await moduleFetch<EmailPreferences>(emailPreferencesUrl, {
                method: 'PATCH', body: preferences,
            });
            setEmailPreferences(saved);
            toast.success(tr("Email settings saved"));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : tr("Could not save email settings"));
        } finally {
            setSavingEmail(false);
        }
    }

    const [showMobileDecimals, setShowMobileDecimals] = useStoredBooleanPreference(
        PREF_KEYS.financesTransactionsShowMobileDecimals,
        true,
    );

    return (
        <Box component="main" sx={{ px: { xs: 1, sm: 2 }, py: 1, maxWidth: 720, mx: 'auto' }}>
            <Typography component="h1" variant="h6" sx={{ ...headingSx, mb: 1 }}>
                {tr("Settings")}
            </Typography>
            <Card
                variant="outlined"
                sx={{
                    '& > section': { px: { xs: 1.25, sm: 2 }, py: 1 },
                    '& > section + section': { borderTop: 1, borderColor: 'divider' },
                }}
            >
                <Box component="section" aria-labelledby="typography-settings-title" sx={{ display: 'grid', gap: 1 }}>
                    <Stack spacing={0.25}>
                        <Typography id="typography-settings-title" component="h2" variant="body1" sx={sectionHeadingSx(blue)}>
                            {tr("Typography")}
                        </Typography>
                        <Typography variant="caption" component="p" color="text.secondary" sx={descriptionSx}>
                            {emphasize(tr("Size changes apply **across the app** and are saved in this browser."))}
                        </Typography>
                    </Stack>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: { xs: 0.5, sm: 1 } }}>
                        <TypographySizePicker
                            id="app-small-text-size"
                            label={tr("Small text")}
                            option={smallTextSizeOption}
                            value={smallTextSize}
                        />
                        <TypographySizePicker
                            id="app-text-size"
                            label={tr("Text")}
                            option={textSizeOption}
                            value={textSize}
                        />
                        <TypographySizePicker
                            id="app-headers-size"
                            label={tr("Headers")}
                            option={headerSizeOption}
                            value={headerSize}
                        />
                    </Box>
                </Box>
                <Box component="section" aria-labelledby="device-language-label" sx={inlineSectionSx}>
                    <Stack spacing={0.25}>
                        <Typography id="device-language-label" component="h2" variant="body1" sx={sectionHeadingSx(teal)}>
                            {tr('Device language')}
                        </Typography>
                        <Typography id="device-language-description" variant="caption" component="p" color="text.secondary" sx={descriptionSx}>
                            {emphasize(tr('**Saved automatically** in this browser. **English is the default**.'))}
                        </Typography>
                    </Stack>
                    <ToggleButtonGroup
                        exclusive
                        fullWidth
                        size="small"
                        value={language}
                        onChange={(_, nextLanguage) => {
                            if (nextLanguage === 'gr' || nextLanguage === 'en') setLanguage(nextLanguage);
                        }}
                        aria-labelledby="device-language-label"
                        aria-describedby="device-language-description"
                        sx={{ '& .MuiToggleButton-root': { minHeight: 36 } }}
                    >
                        <ToggleButton value="gr">Ελληνικά (GR)</ToggleButton>
                        <ToggleButton value="en">English (EN)</ToggleButton>
                    </ToggleButtonGroup>
                </Box>
                <Stack component="section" aria-labelledby="navbar-links-title" spacing={0.5}>
                    <Typography id="navbar-links-title" component="h2" variant="body1" sx={sectionHeadingSx(deepPurple)}>
                        {tr("Navbar links")}
                    </Typography>
                    <Typography variant="caption" component="p" color="text.secondary" sx={descriptionSx}>
                        {emphasize(tr("Choose which **links appear in the navbar**. Changes are saved automatically in this browser."))}
                    </Typography>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
                            columnGap: { xs: 1, sm: 2 },
                        }}
                    >
                        {NAVBAR_LINK_OPTIONS.map(({ key, label }) => {
                            const Icon = navbarLinkIcons[key];
                            return (
                                <FormControlLabel
                                    key={key}
                                    labelPlacement="start"
                                    sx={switchRowSx}
                                    control={
                                        <Switch
                                            size="small"
                                            checked={visibility[key]}
                                            onChange={(event) => setLinkVisible(key, event.target.checked)}
                                        />
                                    }
                                    label={
                                        <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                            <Icon fontSize="small" sx={{ flexShrink: 0 }} />
                                            {label}
                                        </Box>
                                    }
                                />
                            );
                        })}
                    </Box>
                </Stack>
                <Stack component="section" aria-labelledby="email-notifications-title" spacing={0.5}>
                    <Typography id="email-notifications-title" component="h2" variant="body1" sx={sectionHeadingSx(pink)}>
                        {tr("Email notifications")}
                    </Typography>
                    <Typography variant="caption" component="p" color="text.secondary" sx={descriptionSx}>
                        {emphasize(tr("Choose which emails to receive at your account email address. These choices apply to **all your active teams**. Summaries are only sent when there are **matching events**. Changes are saved automatically."))}
                    </Typography>
                    {emailError && (
                        <Alert severity="error" action={<Button size="small" onClick={() => void loadEmailPreferences()}>{tr("Retry")}</Button>}>
                            {emailError}
                        </Alert>
                    )}
                    {!emailPreferences && !emailError && <Typography color="text.secondary">{tr("Loading email settings…")}</Typography>}
                    <Box sx={{ '& > label + label': { borderTop: 1, borderColor: 'divider' } }}>
                        {emailOptions.map((option) => (
                            <FormControlLabel
                                key={option.key}
                                labelPlacement="start"
                                disableTypography
                                sx={{ ...switchRowSx, display: 'flex', py: 0.5 }}
                                control={
                                    <Switch
                                        size="small"
                                        checked={emailPreferences?.[option.key] ?? false}
                                        disabled={!emailPreferences || savingEmail}
                                        slotProps={{
                                            input: {
                                                'aria-labelledby': `${option.key}-label`,
                                                'aria-describedby': `${option.key}-description`,
                                            },
                                        }}
                                        onChange={(event) => emailPreferences && void saveEmailPreferences({
                                            ...emailPreferences,
                                            [option.key]: event.target.checked,
                                        })}
                                    />
                                }
                                label={
                                    <Box component="span">
                                        <Typography
                                            id={`${option.key}-label`}
                                            component="span"
                                            variant="body1"
                                            sx={{ display: 'block', fontWeight: 700, lineHeight: 1.35 }}
                                        >
                                            {option.label}
                                        </Typography>
                                        <Typography
                                            id={`${option.key}-description`}
                                            component="span"
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{ ...descriptionSx, display: 'block' }}
                                        >
                                            {option.description}
                                        </Typography>
                                    </Box>
                                }
                            />
                        ))}
                    </Box>
                    {emailPreferences?.dailyEventsEmailEnabled && (
                        <Box sx={{ pt: 0.5 }}>
                            <TextField
                                id="daily-events-email-hour"
                                select
                                size="small"
                                label={tr("Send at (Athens time)")}
                                value={emailPreferences.dailyEventsEmailHour}
                                disabled={savingEmail}
                                onChange={(event) => void saveEmailPreferences({ ...emailPreferences, dailyEventsEmailHour: Number(event.target.value) })}
                                helperText={emphasize(tr("Europe/Athens, including **daylight saving time**. Saved automatically."))}
                                fullWidth
                                sx={{ maxWidth: '26rem' }}
                            >
                                {Array.from({ length: 24 }, (_, hour) => (
                                    <MenuItem key={hour} value={hour}>{String(hour).padStart(2, '0')}:00</MenuItem>
                                ))}
                            </TextField>
                        </Box>
                    )}
                </Stack>
                <Box component="section">
                    <FormControlLabel
                        labelPlacement="start"
                        sx={{ ...switchRowSx, display: 'flex' }}
                        control={
                            <Switch
                                size="small"
                                checked={showMobileDecimals}
                                onChange={(e) => setShowMobileDecimals(e.target.checked)}
                            />
                        }
                        label={emphasize(tr("Display **decimals in mobile** for financial transactions"))}
                    />
                </Box>
            </Card>
        </Box>
    );
}
