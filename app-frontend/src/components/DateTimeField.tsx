'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Box, Button, IconButton, InputAdornment, Popover, Stack, TextField, Typography } from '@mui/material';
import type { TextFieldProps } from '@mui/material';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, addMonths, format, getDaysInMonth, startOfMonth, startOfWeek } from 'date-fns';

import { formatDayOfWeekShort } from '@/i18n/formatters';
import { intlLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { formatDate } from '@/lib/ui/formatDateTime';

type FieldType = 'date' | 'datetime-local' | 'time';
type Props = Omit<TextFieldProps, 'value' | 'onChange' | 'type' | 'slotProps'> & {
    type: FieldType;
    value: string;
    onValueChange: (value: string) => void;
    min?: string;
    max?: string;
};

const datePattern = /^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const pad = (value: string) => value.padStart(2, '0');

function displayValue(value: string, type: FieldType, showDayOfWeek: boolean) {
    if (!value) return '';
    if (type === 'time') return value.slice(0, 5);
    const [day, time] = value.split('T');
    const date = formatDate(day, { showDayOfWeek });
    return time ? `${date} ${time.slice(0, 5)}` : date;
}

function parseValue(text: string, type: FieldType, currentValue: string): string | null {
    if (!text) return '';
    if (type === 'time') return timePattern.test(text) ? text : null;

    const [date, time, extra] = text.split(/\s+/);
    const match = datePattern.exec(date);
    if (!match || extra || (type === 'date' ? time : !time || !timePattern.test(time))) return null;

    const [, day, month, year] = match;
    // Keep an existing century when editing its abbreviated year.
    const fullYear = year.length === 4 ? year
        : currentValue.slice(2, 4) === year ? currentValue.slice(0, 4) : `20${year}`;
    const isoDay = `${fullYear}-${pad(month)}-${pad(day)}`;
    const parsedDate = new Date(`${isoDay}T12:00:00`);
    if (Number.isNaN(parsedDate.getTime()) || format(parsedDate, 'yyyy-MM-dd') !== isoDay) return null;
    return time ? `${isoDay}T${time}` : isoDay;
}

export default function DateTimeField({ type, value, onValueChange, min, max, disabled, error, helperText, ...props }: Props) {
    const [draft, setDraft] = useState<string | null>(null);
    const [focused, setFocused] = useState(false);
    const [invalid, setInvalid] = useState(false);
    const [previousValue, setPreviousValue] = useState(value);
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [month, setMonth] = useState(() => startOfMonth(new Date()));
    const [pickedDay, setPickedDay] = useState('');
    const [pickedTime, setPickedTime] = useState('');
    const input = useRef<HTMLInputElement>(null);
    const calendarId = useId();
    const placeholder = type === 'date' ? 'dd/mm/yy' : type === 'time' ? 'HH:mm' : 'dd/mm/yy HH:mm';
    const invalidMessage = tr('Enter a valid date or time within the allowed range.');
    const inRange = (next: string) => !next || ((!min || next >= min) && (!max || next <= max));
    const selectedDay = pickedDay || value.split('T')[0];
    const pickedValue = pickedDay && timePattern.test(pickedTime) ? `${pickedDay}T${pickedTime}` : '';
    const firstDay = startOfWeek(month, { weekStartsOn: 1 });
    const daysInMonth = getDaysInMonth(month);
    const offset = (month.getDay() + 6) % 7;

    if (previousValue !== value) {
        setPreviousValue(value);
        setDraft(null);
        setInvalid(false);
    }

    useEffect(() => {
        input.current?.setCustomValidity('');
    }, [value]);

    function parseDraft(text: string) {
        const cleaned = text.trim();
        if (cleaned === displayValue(value, type, false)) return value;
        const parsed = parseValue(cleaned, type, value);
        return parsed !== null && inRange(parsed) ? parsed : null;
    }

    function setValidity(valid: boolean) {
        input.current?.setCustomValidity(valid ? '' : invalidMessage);
        setInvalid(!valid);
    }

    function commit(next: string) {
        setValidity(true);
        setDraft(null);
        if (next !== value) onValueChange(next);
    }

    function valueForDay(day: string) {
        if (type === 'date') return day;
        const time = timePattern.test(pickedTime) ? pickedTime : '00:00';
        const candidate = `${day}T${time}`;
        if (min?.startsWith(day + 'T') && candidate < min) return min;
        if (max?.startsWith(day + 'T') && candidate > max) return max;
        return candidate;
    }

    return (
        <>
            <TextField
                {...props}
                inputRef={input}
                disabled={disabled}
                placeholder={placeholder}
                error={error || invalid}
                helperText={invalid ? invalidMessage : helperText}
                value={draft ?? displayValue(value, type, !focused)}
                onFocus={() => setFocused(true)}
                onChange={(event) => {
                    const text = event.target.value;
                    setDraft(text);
                    input.current?.setCustomValidity(parseDraft(text) === null ? invalidMessage : '');
                    setInvalid(false);
                }}
                onBlur={() => {
                    setFocused(false);
                    if (draft === null) return;
                    const next = parseDraft(draft);
                    if (next === null) setValidity(false);
                    else commit(next);
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' && draft !== null) {
                        event.preventDefault();
                        event.stopPropagation();
                        input.current?.blur();
                    }
                    if (event.key === 'Escape' && draft !== null) {
                        event.stopPropagation();
                        setValidity(true);
                        setDraft(null);
                    }
                }}
                slotProps={{
                    inputLabel: { shrink: true },
                    htmlInput: { autoComplete: 'off', spellCheck: false },
                    input: type === 'time' ? undefined : {
                        sx: {
                            pr: 0.5,
                            '& .MuiInputBase-input': { pl: 1 },
                        },
                        endAdornment: (
                            <InputAdornment position="end" sx={{ ml: 0 }}>
                                <IconButton
                                    type="button"
                                    size="small"
                                    disabled={disabled}
                                    aria-label={tr('Choose date')}
                                    aria-haspopup="dialog"
                                    aria-expanded={Boolean(anchor)}
                                    aria-controls={anchor ? calendarId : undefined}
                                    onClick={(event) => {
                                        const day = value.split('T')[0];
                                        const date = new Date(`${day}T12:00:00`);
                                        setMonth(startOfMonth(Number.isNaN(date.getTime()) ? new Date() : date));
                                        setPickedDay(day);
                                        setPickedTime(value.split('T')[1]?.slice(0, 5) ?? '00:00');
                                        setAnchor(event.currentTarget);
                                    }}
                                >
                                    <CalendarDays size={16} />
                                </IconButton>
                            </InputAdornment>
                        ),
                    },
                }}
            />
            {anchor && (
                <Popover
                    open
                    anchorEl={anchor}
                    onClose={() => setAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{ paper: { id: calendarId, role: 'dialog', 'aria-label': tr('Choose date'), sx: { p: 1.5 } } }}
                >
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                        <IconButton type="button" size="small" aria-label={tr('Previous month')} onClick={() => setMonth(addMonths(month, -1))}>
                            <ChevronLeft size={18} />
                        </IconButton>
                        <Typography variant="body2" aria-live="polite">
                            {month.toLocaleDateString(intlLocale(), { month: 'long', year: 'numeric' })}
                        </Typography>
                        <IconButton type="button" size="small" aria-label={tr('Next month')} onClick={() => setMonth(addMonths(month, 1))}>
                            <ChevronRight size={18} />
                        </IconButton>
                    </Stack>
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 2rem)', textAlign: 'center', mt: 1 }}>
                        {Array.from({ length: 7 }, (_, index) => (
                            <Typography key={index} variant="caption" color="text.secondary">
                                {formatDayOfWeekShort(addDays(firstDay, index))}
                            </Typography>
                        ))}
                        {Array.from({ length: offset }, (_, index) => <span key={`offset-${index}`} />)}
                        {Array.from({ length: daysInMonth }, (_, index) => {
                            const day = format(addDays(month, index), 'yyyy-MM-dd');
                            const next = valueForDay(day);
                            const selected = day === selectedDay;
                            return (
                                <Button
                                    key={day}
                                    type="button"
                                    size="small"
                                    variant={selected ? 'contained' : 'text'}
                                    aria-pressed={selected}
                                    aria-label={formatDate(day)}
                                    disabled={!inRange(next)}
                                    sx={{ minWidth: 0, px: 0 }}
                                    onClick={() => {
                                        if (type === 'datetime-local') {
                                            setPickedDay(day);
                                            setPickedTime(next.split('T')[1].slice(0, 5));
                                            return;
                                        }
                                        commit(next);
                                        setAnchor(null);
                                    }}
                                >
                                    {index + 1}
                                </Button>
                            );
                        })}
                    </Box>
                    {type === 'datetime-local' && (
                        <Stack direction="row" spacing={1} sx={{ mt: 2, alignItems: 'center' }}>
                            <TextField
                                label={tr('Time')}
                                placeholder="HH:mm"
                                value={pickedTime}
                                onChange={(event) => setPickedTime(event.target.value)}
                                size="small"
                                sx={{ width: '7rem' }}
                                slotProps={{ inputLabel: { shrink: true } }}
                            />
                            <Button
                                type="button"
                                disabled={!pickedValue || !inRange(pickedValue)}
                                onClick={() => {
                                    commit(pickedValue);
                                    setAnchor(null);
                                }}
                            >
                                {tr('Apply')}
                            </Button>
                        </Stack>
                    )}
                </Popover>
            )}
        </>
    );
}
