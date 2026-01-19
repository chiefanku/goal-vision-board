import React from 'react';

const STATUS_COLORS = {
  'not-started': '#9e9e9e',
  'in-progress': '#2196f3',
  'on-track': '#4caf50',
  'completed': '#8bc34a',
  'struggling': '#ff9800'
};

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

function MonthlyCalendar({ checkIns, onMonthClick, year = new Date().getFullYear() }) {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const getMonthKey = (monthIndex) => {
    const month = String(monthIndex + 1).padStart(2, '0');
    return `${year}-${month}`;
  };

  const isCurrentMonth = (monthIndex) => {
    return getMonthKey(monthIndex) === currentMonth;
  };

  const isPastMonth = (monthIndex) => {
    const monthKey = getMonthKey(monthIndex);
    return monthKey < currentMonth;
  };

  const isFutureMonth = (monthIndex) => {
    const monthKey = getMonthKey(monthIndex);
    return monthKey > currentMonth;
  };

  return (
    <div className="monthly-calendar">
      <div className="calendar-grid">
        {MONTHS.map((month, index) => {
          const monthKey = getMonthKey(index);
          const checkIn = checkIns[monthKey];
          const hasCheckIn = !!checkIn;
          const status = checkIn?.status;

          let className = 'calendar-month';
          if (isCurrentMonth(index)) className += ' current';
          if (isFutureMonth(index)) className += ' future';
          if (hasCheckIn) className += ' has-checkin';
          if (isPastMonth(index) && !hasCheckIn) className += ' missed';

          return (
            <div
              key={monthKey}
              className={className}
              onClick={() => onMonthClick?.(monthKey)}
              title={hasCheckIn ? `Status: ${status}` : 'No check-in'}
              style={{
                backgroundColor: hasCheckIn ? STATUS_COLORS[status] : undefined
              }}
            >
              <span className="month-name">{month}</span>
              {hasCheckIn && (
                <span className="checkin-indicator">✓</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MonthlyCalendar;
