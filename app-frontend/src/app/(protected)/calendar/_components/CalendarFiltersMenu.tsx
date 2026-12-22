'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Badge,
    Box,
    Button,
    ButtonGroup,
    Checkbox,
    Dialog,
    FormControlLabel,
    IconButton,
    Popover,
    Stack,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda';
import ViewHeadlineIcon from '@mui/icons-material/ViewHeadline';

import ParticipantFilterBar from './ParticipantFilterBar';
import type { ParticipantFilter } from './ParticipantFilterBar';
import { PastEntriesFilter } from './PastEntriesFilter';
import type { PastFilter } from './PastEntriesFilter';
import type { CalendarEventViewMode } from '../_hooks/useCalendarEventViewMode';

type SortMode = 'event' | 'notify';

type Props = {
    participantFilter: ParticipantFilter;
    onParticipantFilterChange: (value: ParticipantFilter) => void;
    pastFilter?: PastFilter;
    onPastFilterChange?: (value: PastFilter) => void;
    lockPastToFuture?: boolean;
    showPast?: boolean;
    onShowPastChange?: (checked: boolean) => void;
    sortMode?: SortMode;
    onSortModeChange?: (mode: SortMode) => void;
    viewMode?: CalendarEventViewMode;
    onViewModeChange?: (mode: CalendarEventViewMode) => void;
    hasActiveFilters?: boolean;
};

export default function CalendarFiltersMenu({
    participantFilter,
    onParticipantFilterChange,
    pastFilter,
    onPastFilterChange,
    lockPastToFuture = false,
    showPast,
    onShowPastChange,
    sortMode,
    onSortModeChange,
    viewMode,
    onViewModeChange,
    hasActiveFilters = false,
}: Props) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'), { noSsr: true });
    const [open, setOpen] = React.useState(false);
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const historyPushedRef = React.useRef(false);

    const closeOverlay = React.useCallback(() => {
        setOpen(false);
        setAnchorEl(null);
    }, []);

    const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(e.currentTarget);
        setOpen(true);
    };

    const handleClose = () => {
        closeOverlay();
        if (historyPushedRef.current) {
            historyPushedRef.current = false;
            window.history.back();
        }
    };

    React.useEffect(() => {
        if (!open || !isMobile) return undefined;

        if (!historyPushedRef.current) {
            const currentState =
                window.history.state && typeof window.history.state === 'object'
                    ? window.history.state
                    : {};
            window.history.pushState({ ...currentState, calendarFiltersOpen: true }, '');
            historyPushedRef.current = true;
        }

        const onPopState = () => {
            historyPushedRef.current = false;
            closeOverlay();
        };
        window.addEventListener('popstate', onPopState);
        return () => {
            window.removeEventListener('popstate', onPopState);
        };
    }, [open, isMobile, closeOverlay]);

    const filterHintSx = {
        color: 'text.secondary',
        fontSize: '0.75rem',
        lineHeight: 1.3,
    } as const;

    const filterPaperSx = {
        bgcolor: 'background.default',
        backgroundImage: 'none',
    } as const;

    const filterFields = (
        <Stack spacing={isMobile ? 3.5 : 2.5}>
            {pastFilter != null && onPastFilterChange != null && (
                <Stack spacing={0.75}>
                    <Typography variant="caption" sx={filterHintSx}>

                        {tr("Show past events, upcoming events, or both.")}
                    </Typography>
                    <PastEntriesFilter
                        value={pastFilter}
                        onChange={onPastFilterChange}
                        lockToFuture={lockPastToFuture}
                        size={isMobile ? 'medium' : 'small'}
                        fullWidth={isMobile}
                    />
                </Stack>
            )}
            {showPast != null && onShowPastChange != null && (
                <Stack spacing={0.75}>
                    <Typography variant="caption" sx={filterHintSx}>

                        {tr("Include series that only have past events.")}
                    </Typography>
                    <FormControlLabel
                        sx={{ mr: 0, ml: 0 }}
                        control={
                            <Checkbox
                                checked={showPast}
                                onChange={(_, checked) => onShowPastChange(checked)}
                                size={isMobile ? 'medium' : 'small'}
                            />
                        }
                        label={tr("Past")}
                    />
                </Stack>
            )}
            <Stack spacing={0.75}>
                <Typography variant="caption" sx={filterHintSx}>

                    {tr("Show events for one person, or everyone.")}
                </Typography>
                <Box>
                    <ParticipantFilterBar
                        value={participantFilter}
                        onChange={onParticipantFilterChange}
                        wrap
                        justifyContent="flex-start"
                    />
                </Box>
            </Stack>
            {sortMode != null && onSortModeChange != null && (
                <Stack spacing={0.75}>
                    <Typography variant="caption" sx={filterHintSx}>

                        {tr("Order by event date or by notification time.")}
                    </Typography>
                    <ButtonGroup
                        size={isMobile ? 'medium' : 'small'}
                        fullWidth={isMobile}
                        aria-label={tr("Sort mode")}
                        sx={{
                            '& .MuiButton-root': {
                                textTransform: 'none',
                                gap: 0.75,
                                flex: 1,
                                minWidth: 0,
                            },
                        }}
                    >
                        <Button
                            variant={sortMode === 'event' ? 'contained' : 'outlined'}
                            onClick={() => onSortModeChange('event')}
                            startIcon={<CalendarMonthIcon fontSize="small" />}
                        >

                            {tr("Calendar")}
                        </Button>
                        <Button
                            variant={sortMode === 'notify' ? 'contained' : 'outlined'}
                            onClick={() => onSortModeChange('notify')}
                            startIcon={<NotificationsIcon fontSize="small" />}
                        >

                            {tr("Notifications")}
                        </Button>
                    </ButtonGroup>
                </Stack>
            )}
            {viewMode != null && onViewModeChange != null && (
                <Stack spacing={0.75}>
                    <Typography variant="caption" sx={filterHintSx}>

                        {tr("Show full cards or one line per entry.")}
                    </Typography>
                    <ButtonGroup
                        size={isMobile ? 'medium' : 'small'}
                        fullWidth={isMobile}
                        aria-label={tr("View mode")}
                        sx={{
                            '& .MuiButton-root': {
                                textTransform: 'none',
                                gap: 0.75,
                                flex: 1,
                                minWidth: 0,
                            },
                        }}
                    >
                        <Button
                            variant={viewMode === 'cards' ? 'contained' : 'outlined'}
                            onClick={() => onViewModeChange('cards')}
                            startIcon={<ViewAgendaIcon fontSize="small" />}
                        >

                            {tr("Cards")}
                        </Button>
                        <Button
                            variant={viewMode === 'compact' ? 'contained' : 'outlined'}
                            onClick={() => onViewModeChange('compact')}
                            startIcon={<ViewHeadlineIcon fontSize="small" />}
                        >

                            {tr("Compact")}
                        </Button>
                    </ButtonGroup>
                </Stack>
            )}
        </Stack>
    );

    return (
        <>
            <Tooltip title={tr("Filters")}>
                <Badge
                    color="primary"
                    variant="dot"
                    overlap="circular"
                    invisible={!hasActiveFilters}
                >
                    <IconButton
                        aria-label={tr("Filters")}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                        onClick={handleOpen}
                        sx={{
                            height: 40,
                            width: 40,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: '8px',
                            '&:hover': {
                                borderColor: 'text.disabled',
                            },
                        }}
                    >
                        <FilterListIcon />
                    </IconButton>
                </Badge>
            </Tooltip>
            {isMobile ? (
                <Dialog
                    fullScreen
                    open={open}
                    onClose={handleClose}
                    aria-labelledby="calendar-filters-title"
                    slotProps={{ paper: { sx: filterPaperSx } }}
                >
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            alignItems: 'center',
                            px: 2,
                            py: 1.5,
                            borderBottom: 1,
                            borderColor: 'divider',
                            flexShrink: 0,
                        }}
                    >
                        <Typography
                            id="calendar-filters-title"
                            variant="h6"
                            sx={{ flex: 1, fontWeight: 700 }}
                        >

                            {tr("Filters")}
                        </Typography>
                        <Button variant="contained" onClick={handleClose}>

                            {tr("Done")}
                        </Button>
                    </Stack>
                    <Box sx={{ p: 2, overflow: 'auto' }}>{filterFields}</Box>
                </Dialog>
            ) : (
                <Popover
                    open={open}
                    anchorEl={anchorEl}
                    onClose={handleClose}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{
                        paper: {
                            sx: { ...filterPaperSx, p: 1.5, minWidth: 280, maxWidth: 420 },
                        },
                    }}
                >
                    {filterFields}
                </Popover>
            )}
        </>
    );
}
