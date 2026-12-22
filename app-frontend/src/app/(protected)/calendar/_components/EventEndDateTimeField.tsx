'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    EventDurationPickerDialog,
    type EventDurationMinutes,
} from './EventDurationPickerDialog';
import { toLocalDateTimeInputValue } from '../_helpers/calendarDateHelpers';

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_CANCEL_PX = 10;

type Props = {
    eventDate: string;
    endDate: string;
    onEndDateChange: (value: string) => void;
    onFormChange?: () => void;
    error?: boolean;
    helperText?: string;
};

export function EventEndDateTimeField({
    eventDate,
    endDate,
    onEndDateChange,
    onFormChange,
    error,
    helperText,
}: Props) {
    const [durationOpen, setDurationOpen] = React.useState(false);
    const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const didLongPress = React.useRef(false);
    const pointerStart = React.useRef<{ x: number; y: number } | null>(null);

    const clearLongPressTimer = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
        pointerStart.current = null;
    };

    const handlePointerDown = (e: React.PointerEvent) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        didLongPress.current = false;
        pointerStart.current = { x: e.clientX, y: e.clientY };
        longPressTimer.current = setTimeout(() => {
            didLongPress.current = true;
            setDurationOpen(true);
            if (e.currentTarget instanceof HTMLElement) {
                const input = e.currentTarget.querySelector('input');
                input?.blur();
            }
        }, LONG_PRESS_MS);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!pointerStart.current || !longPressTimer.current) return;
        const dx = e.clientX - pointerStart.current.x;
        const dy = e.clientY - pointerStart.current.y;
        if (dx * dx + dy * dy > LONG_PRESS_MOVE_CANCEL_PX * LONG_PRESS_MOVE_CANCEL_PX) {
            clearLongPressTimer();
        }
    };

    const handleClickCapture = (e: React.MouseEvent) => {
        if (!didLongPress.current) return;
        e.preventDefault();
        e.stopPropagation();
        didLongPress.current = false;
    };

    React.useEffect(() => () => clearLongPressTimer(), []);

    const applyDuration = (minutes: EventDurationMinutes) => {
        if (!eventDate) {
            setDurationOpen(false);
            return;
        }
        const start = new Date(eventDate);
        if (Number.isNaN(start.getTime())) {
            setDurationOpen(false);
            return;
        }
        const end = new Date(start.getTime() + minutes * 60 * 1000);
        onEndDateChange(toLocalDateTimeInputValue(end));
        onFormChange?.();
        setDurationOpen(false);
    };

    return (
        <>
            <DateTimeField
                label={tr("End Date & Time")}
                type="datetime-local"
                value={endDate}
                onValueChange={onEndDateChange}
                fullWidth
                size="small"
                error={error}
                helperText={helperText}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={clearLongPressTimer}
                onPointerLeave={clearLongPressTimer}
                onPointerCancel={clearLongPressTimer}
                onClickCapture={handleClickCapture}
                sx={{
                    '& .MuiInputBase-input': { fontSize: '0.75rem' },
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                }}
                min={eventDate || undefined}
            />
            <EventDurationPickerDialog
                open={durationOpen}
                onClose={() => setDurationOpen(false)}
                onSelect={applyDuration}
                disabled={!eventDate}
            />
        </>
    );
}
