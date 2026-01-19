import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend
} from 'recharts';

const STATUS_COLORS = {
  'not-started': '#9e9e9e',
  'in-progress': '#2196f3',
  'on-track': '#4caf50',
  'completed': '#8bc34a',
  'struggling': '#ff9800'
};

const STATUS_VALUES = {
  'not-started': 1,
  'struggling': 2,
  'in-progress': 3,
  'on-track': 4,
  'completed': 5
};

const STATUS_LABELS = {
  'not-started': 'Not Started',
  'in-progress': 'In Progress',
  'on-track': 'On Track',
  'completed': 'Completed',
  'struggling': 'Struggling'
};

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

function ProgressChart({ resolution, onClose }) {
  const year = new Date().getFullYear();

  const chartData = MONTHS.map((month, index) => {
    const monthKey = `${year}-${String(index + 1).padStart(2, '0')}`;
    const checkIn = resolution.checkIns?.[monthKey];

    return {
      month,
      monthKey,
      status: checkIn?.status || null,
      value: checkIn ? STATUS_VALUES[checkIn.status] : 0,
      notes: checkIn?.notes || '',
      photo: checkIn?.photo || ''
    };
  });

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      if (!data.status) return null;

      return (
        <div className="chart-tooltip">
          <p className="tooltip-month">{data.month}</p>
          <p className="tooltip-status" style={{ color: STATUS_COLORS[data.status] }}>
            {STATUS_LABELS[data.status]}
          </p>
          {data.notes && (
            <p className="tooltip-notes">"{data.notes.substring(0, 100)}..."</p>
          )}
        </div>
      );
    }
    return null;
  };

  const getCheckInCount = () => {
    return Object.keys(resolution.checkIns || {}).length;
  };

  const getAverageProgress = () => {
    const checkIns = Object.values(resolution.checkIns || {});
    if (checkIns.length === 0) return 0;

    const total = checkIns.reduce((sum, ci) => {
      const weights = { 'completed': 100, 'on-track': 75, 'in-progress': 50, 'struggling': 25, 'not-started': 0 };
      return sum + (weights[ci.status] || 0);
    }, 0);

    return Math.round(total / checkIns.length);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content progress-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>&times;</button>

        <h2>Progress Overview</h2>
        <h3>{resolution.title}</h3>

        {resolution.visionImage && (
          <div className="progress-vision-image">
            <img src={resolution.visionImage} alt="Vision" />
          </div>
        )}

        <div className="progress-stats">
          <div className="stat">
            <span className="stat-value">{getCheckInCount()}</span>
            <span className="stat-label">Check-ins</span>
          </div>
          <div className="stat">
            <span className="stat-value">{getAverageProgress()}%</span>
            <span className="stat-label">Avg Progress</span>
          </div>
        </div>

        <div className="chart-container">
          <h4>Year at a Glance</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
                domain={[0, 5]}
                ticks={[1, 2, 3, 4, 5]}
                tickFormatter={(value) => {
                  const labels = ['', 'N/S', 'Str', 'IP', 'OT', 'Done'];
                  return labels[value] || '';
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.status ? STATUS_COLORS[entry.status] : '#e0e0e0'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="checkin-history">
          <h4>Check-in History</h4>
          {Object.entries(resolution.checkIns || {})
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([monthKey, checkIn]) => {
              const monthName = new Date(monthKey + '-01').toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric'
              });

              return (
                <div key={monthKey} className="history-item">
                  <div className="history-header">
                    <span className="history-month">{monthName}</span>
                    <span
                      className="history-status"
                      style={{ backgroundColor: STATUS_COLORS[checkIn.status] }}
                    >
                      {STATUS_LABELS[checkIn.status]}
                    </span>
                  </div>
                  {checkIn.notes && (
                    <p className="history-notes">{checkIn.notes}</p>
                  )}
                  {checkIn.photo && (
                    <div className="history-photo">
                      <img src={checkIn.photo} alt="Progress" />
                    </div>
                  )}
                </div>
              );
            })}

          {Object.keys(resolution.checkIns || {}).length === 0 && (
            <p className="no-checkins">No check-ins yet. Start tracking your progress!</p>
          )}
        </div>

        <div className="form-actions">
          <button className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProgressChart;
