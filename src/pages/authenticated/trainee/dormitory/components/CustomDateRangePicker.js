import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import {
    Box,
    Button,
    Grid,
    IconButton,
    Paper,
    Popover,
    Stack,
    TextField,
    Typography
} from '@mui/material';
import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import { useEffect, useRef, useState } from 'react';

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

// Month names
const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const CustomDateRangePicker = ({ value = [null, null], onChange, ...props }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [tempRange, setTempRange] = useState([...value]);
    const [hoveredDate, setHoveredDate] = useState(null);
    const [currentMonth, setCurrentMonth] = useState(dayjs());
    const [viewMode, setViewMode] = useState('days'); // 'days' or 'months' or 'years'
    const textFieldRef = useRef(null);

    const open = Boolean(anchorEl);

    // Sync with external value changes
    useEffect(() => {
        setTempRange([...value]);
    }, [value]);

    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);

        if (value?.[0]) {
            setCurrentMonth(value[0]);
        } else {
            setCurrentMonth(dayjs());
        }

        setViewMode('days');
    };


    const handleClose = () => {
        setAnchorEl(null);
        setHoveredDate(null);
    };

    const handleApply = () => {
        if (typeof onChange === 'function') {
            // Support both array and (from, to) signatures
            if (onChange.length >= 2) {
                onChange(tempRange[0], tempRange[1]);
            } else {
                onChange(tempRange);
            }
        }
        handleClose();
    };

    const handleReset = () => {
        const clearedRange = [null, null];
        setTempRange(clearedRange);

        if (typeof onChange === 'function') {
            if (onChange.length >= 2) {
                onChange(null, null);
            } else {
                onChange(clearedRange);
            }
        }

        handleClose();
    };

    const handleDateClick = (date) => {
        let newRange = [...tempRange];
        if (!date.isSame(currentMonth, 'month')) {
            setCurrentMonth(date.startOf('month'));
        }

        // If no start date selected, or both dates are selected, start new range
        if (!newRange[0] || (newRange[0] && newRange[1])) {
            newRange = [date, null];
        }
        // If start date is selected but no end date
        else if (newRange[0] && !newRange[1]) {
            // If clicked date is before start date, swap them
            if (date.isBefore(newRange[0])) {
                newRange = [date, newRange[0]];
            } else {
                newRange = [newRange[0], date];
            }
        }

        setTempRange(newRange);

        // If both dates are selected, auto-close (optional)
        if (newRange[0] && newRange[1]) {
            // onChange(newRange); // Uncomment for auto-apply
            // handleClose(); // Uncomment for auto-close
        }
    };

    const isDateSelected = (date) => {
        if (!tempRange[0]) return false;
        if (tempRange[0] && !tempRange[1]) {
            return date.isSame(tempRange[0], 'day');
        }
        return date.isSame(tempRange[0], 'day') || date.isSame(tempRange[1], 'day');
    };

    const isDateInRange = (date) => {
        if (!tempRange[0] || !tempRange[1]) return false;
        return date.isAfter(tempRange[0]) && date.isBefore(tempRange[1]);
    };

    const isDateStart = (date) => {
        return tempRange[0] && date.isSame(tempRange[0], 'day');
    };

    const isDateEnd = (date) => {
        return tempRange[1] && date.isSame(tempRange[1], 'day');
    };

    const isDateHoveredInRange = (date) => {
        if (!tempRange[0] || tempRange[1] || !hoveredDate) return false;

        const start = tempRange[0];
        const end = hoveredDate;

        if (start.isBefore(end)) {
            return date.isAfter(start) && date.isBefore(end);
        } else {
            return date.isAfter(end) && date.isBefore(start);
        }
    };

    const generateCalendarDays = () => {
        const startOfMonth = currentMonth.startOf('month');
        const endOfMonth = currentMonth.endOf('month');

        // Day of week for the first day of month (0 = Sunday, 1 = Monday, etc.)
        const firstDayOfWeek = startOfMonth.day();

        const prevMonth = currentMonth.subtract(1, 'month');
        const nextMonth = currentMonth.add(1, 'month');
        const daysInPrevMonth = prevMonth.daysInMonth();
        const daysInMonth = endOfMonth.date();

        const days = [];

        // Previous month days (to fill the first row)
        for (let i = firstDayOfWeek; i > 0; i--) {
            const date = prevMonth.date(daysInPrevMonth - i + 1);
            days.push({
                date,
                day: date.date(),
                isCurrentMonth: false,
                // Keep selectable so user can start or end range in adjacent month
                isDisabled: false,
            });
        }

        // Current month days
        for (let i = 1; i <= daysInMonth; i++) {
            const date = currentMonth.date(i);
            days.push({
                date,
                day: i,
                isCurrentMonth: true,
                isDisabled: false,
            });
        }

        // Next month days (to complete full weeks)
        const totalCells = Math.ceil(days.length / 7) * 7;
        const remainingCells = totalCells - days.length;

        for (let i = 1; i <= remainingCells; i++) {
            const date = nextMonth.date(i);
            days.push({
                date,
                day: i,
                isCurrentMonth: false,
                // Keep selectable for cross‑month ranges
                isDisabled: false,
            });
        }

        return days;
    };

    const navigateMonth = (direction) => {
        setCurrentMonth(currentMonth.add(direction, 'month'));
    };

    const handleMonthSelect = (monthIndex) => {
        setCurrentMonth(currentMonth.month(monthIndex));
        setViewMode('days');
    };

    const handleYearSelect = (year) => {
        setCurrentMonth(currentMonth.year(year));
        setViewMode('months');
    };

    const displayText = () => {
        if (!tempRange[0]) return 'Select date range';
        if (!tempRange[1]) return `${tempRange[0].format('MMM D, YYYY')} - Select end date`;
        return `${tempRange[0].format('MMM D, YYYY')} - ${tempRange[1].format('MMM D, YYYY')}`;
    };

    const generateYears = () => {
        const baseYear = currentMonth.year();
        const years = [];
        for (let i = baseYear - 10; i <= baseYear + 10; i++) {
            years.push(i);
        }
        return years;
    };


    const formatWeekRow = (weekDays) => {
        return weekDays.map(({ date, day, isCurrentMonth, isDisabled }) => {
            const isSelected = isDateSelected(date);
            const isStart = isDateStart(date);
            const isEnd = isDateEnd(date);
            const isInRange = isDateInRange(date) || isDateHoveredInRange(date);
            const isToday = date.isSame(dayjs(), 'day');

            return (
                <Grid item xs={12 / 7} key={date.toString()}>

                    <Box
                        onMouseEnter={() => !isDisabled && setHoveredDate(date)}
                        onClick={() => !isDisabled && handleDateClick(date)}
                        sx={{
                            width: 40,
                            height: 40,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '50%',
                            cursor: isDisabled ? 'default' : 'pointer',
                            fontSize: '0.875rem',

                            fontWeight: isCurrentMonth ? 500 : 300,
                            color: isDisabled
                                ? 'text.disabled'
                                : isSelected
                                    ? 'white'
                                    : 'text.primary',

                            bgcolor: isDisabled
                                ? 'transparent'
                                : isStart || isEnd
                                    ? 'primary.main'
                                    : isInRange
                                        ? 'primary.light'
                                        : 'transparent',

                            '&:hover': {
                                bgcolor: isDisabled
                                    ? 'transparent'
                                    : isStart || isEnd
                                        ? 'primary.dark'
                                        : 'action.hover',
                            },

                            boxSizing: 'border-box',
                        }}
                    >

                        {day}
                        {/* Start/End indicators */}
                        {(isStart || isEnd) && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: -4,
                                    right: -4,
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: 'white',
                                    border: '1px solid',
                                    borderColor: 'primary.main',
                                }}
                            />
                        )}
                    </Box>
                </Grid>
            );
        });
    };

    const renderCalendarGrid = () => {
        const days = generateCalendarDays();
        const weeks = [];

        // Group days into weeks (7 days per week)
        for (let i = 0; i < days.length; i += 7) {
            weeks.push(days.slice(i, i + 7));
        }

        return (
            <Box>
                {/* Days of week header */}
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(7, 1fr)',
                        mb: 1,
                    }}
                >
                    {daysOfWeek.map((label) => (
                        <Typography
                            key={label}
                            variant="caption"
                            align="center"
                            sx={{ fontWeight: 600, color: 'text.secondary' }}
                        >
                            {label}
                        </Typography>
                    ))}
                </Box>

                {/* Calendar weeks */}
                <Stack spacing={0.5}>
                    {weeks.map((week, index) => (
                        <Box
                            key={index}
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(7, 1fr)',
                                gap: 0.5,
                            }}
                        >
                            {week.map(({ date, day, isCurrentMonth, isDisabled }) => {
                                const isSelected = isDateSelected(date);
                                const isStart = isDateStart(date);
                                const isEnd = isDateEnd(date);
                                const isInRange = isDateInRange(date) || isDateHoveredInRange(date);
                                const isToday = date.isSame(dayjs(), 'day');

                                return (
                                    <Box
                                        key={date.toString()}
                                        onMouseEnter={() => !isDisabled && setHoveredDate(date)}
                                        onClick={() => !isDisabled && handleDateClick(date)}
                                        sx={{
                                            width: 36,
                                            height: 36,
                                            mx: 'auto',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: '50%',
                                            cursor: isDisabled ? 'default' : 'pointer',
                                            fontSize: '0.8rem',
                                            fontWeight: isCurrentMonth ? 500 : 300,
                                            color: isDisabled
                                                ? 'text.disabled'
                                                : isSelected
                                                    ? 'white'
                                                    : 'text.primary',
                                            bgcolor: isDisabled
                                                ? 'transparent'
                                                : isStart || isEnd
                                                    ? 'primary.main'
                                                    : isInRange
                                                        ? 'primary.light'
                                                        : 'transparent',
                                            border: isToday && !isSelected ? '1px solid' : 'none',
                                            borderColor: isToday && !isSelected ? 'primary.main' : 'transparent',
                                            '&:hover': {
                                                bgcolor: isDisabled
                                                    ? 'transparent'
                                                    : isStart || isEnd
                                                        ? 'primary.dark'
                                                        : 'action.hover',
                                            },
                                        }}
                                    >
                                        {day}
                                    </Box>
                                );
                            })}
                        </Box>
                    ))}
                </Stack>
            </Box>
        );
    };

    return (
        <>
            <TextField
                {...props}
                ref={textFieldRef}
                value={displayText()}
                onClick={handleOpen}
                InputProps={{
                    readOnly: true,
                    endAdornment: (
                        <IconButton size="small" onClick={handleOpen}>
                            <CalendarTodayIcon />
                        </IconButton>
                    ),
                }}
                fullWidth
            />

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                PaperProps={{
                    sx: {
                        mt: 1,
                        borderRadius: 2,
                        boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
                    }
                }}
            >
                <Paper sx={{ p: 2, minWidth: 320 }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                        <IconButton
                            size="small"
                            onClick={() => navigateMonth(-1)}
                            disabled={viewMode !== 'days'}
                        >
                            <ChevronLeftIcon />
                        </IconButton>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Button
                                size="small"
                                onClick={() => setViewMode('months')}
                                sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                                {months[currentMonth.month()]}
                            </Button>
                            <Button
                                size="small"
                                onClick={() => setViewMode('years')}
                                sx={{ textTransform: 'none', fontWeight: 600 }}
                            >
                                {currentMonth.year()}
                            </Button>
                        </Box>

                        <IconButton
                            size="small"
                            onClick={() => navigateMonth(1)}
                            disabled={viewMode !== 'days'}
                        >
                            <ChevronRightIcon />
                        </IconButton>
                    </Box>

                    {/* Month/Year Selection */}
                    {viewMode === 'months' && (
                        <Grid container spacing={1} sx={{ mb: 2 }}>
                            {months.map((month, index) => (
                                <Grid item xs={4} key={month}>
                                    <Button
                                        fullWidth
                                        size="small"
                                        variant={currentMonth.month() === index ? 'contained' : 'outlined'}
                                        onClick={() => handleMonthSelect(index)}
                                        sx={{ textTransform: 'none' }}
                                    >
                                        {month.substring(0, 3)}
                                    </Button>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    {viewMode === 'years' && (
                        <Grid container spacing={1} sx={{ mb: 2 }}>
                            {generateYears().map((year) => (
                                <Grid item xs={4} key={year}>
                                    <Button
                                        fullWidth
                                        size="small"
                                        variant={currentMonth.year() === year ? 'contained' : 'outlined'}
                                        onClick={() => handleYearSelect(year)}
                                        sx={{ textTransform: 'none' }}
                                    >
                                        {year}
                                    </Button>
                                </Grid>
                            ))}
                        </Grid>
                    )}

                    {/* Days View */}
                    {viewMode === 'days' && (
                        <>
                            {renderCalendarGrid()}
                        </>
                    )}

                    {/* Selected Range Display */}
                    <Box sx={{
                        mt: 2,
                        p: 2,
                        bgcolor: 'grey.50',
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'grey.200'
                    }}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <EventAvailableIcon color="primary" fontSize="small" />
                            <Typography variant="body2" sx={{ flex: 1 }}>
                                <strong>From:</strong> {tempRange[0] ? tempRange[0].format('MMM D, YYYY') : 'Not selected'}
                            </Typography>
                            <EventBusyIcon color="primary" fontSize="small" />
                            <Typography variant="body2" sx={{ flex: 1 }}>
                                <strong>To:</strong> {tempRange[1] ? tempRange[1].format('MMM D, YYYY') : 'Not selected'}
                            </Typography>
                        </Stack>
                    </Box>

                    {/* Footer Actions */}
                    <Box sx={{
                        mt: 2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 1
                    }}>
                        <Button
                            size="small"
                            onClick={handleReset}
                            variant="outlined"
                            color="error"
                            sx={{ textTransform: 'none' }}
                        >
                            Clear
                        </Button>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                                size="small"
                                onClick={handleClose}
                                variant="outlined"
                                sx={{ textTransform: 'none' }}
                            >
                                Cancel
                            </Button>
                            <Button
                                size="small"
                                onClick={handleApply}
                                variant="contained"
                                disabled={!tempRange[0] || !tempRange[1]}
                                sx={{ textTransform: 'none' }}
                            >
                                Apply Range
                            </Button>
                        </Box>
                    </Box>
                </Paper>
            </Popover>
        </>
    );
};

export default CustomDateRangePicker;