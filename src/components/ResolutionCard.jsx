import React from 'react';
import MonthlyCalendar from './MonthlyCalendar';

const STATUS_COLORS = {
  'not-started': '#9e9e9e',
  'in-progress': '#2196f3',
  'on-track': '#4caf50',
  'completed': '#8bc34a',
  'struggling': '#ff9800'
};

const STATUS_LABELS = {
  'not-started': 'Not Started',
  'in-progress': 'In Progress',
  'on-track': 'On Track',
  'completed': 'Completed',
  'struggling': 'Struggling'
};

function ResolutionCard({ resolution, onEdit, onDelete, onCheckIn, onViewProgress }) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentCheckIn = resolution.checkIns?.[currentMonth];
  const needsCheckIn = !currentCheckIn;

  const getOverallProgress = () => {
    const checkIns = Object.values(resolution.checkIns || {});
    if (checkIns.length === 0) return 0;

    const statusWeights = {
      'completed': 100,
      'on-track': 75,
      'in-progress': 50,
      'struggling': 25,
      'not-started': 0
    };

    const totalWeight = checkIns.reduce((sum, ci) => sum + (statusWeights[ci.status] || 0), 0);
    return Math.round(totalWeight / checkIns.length);
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete "${resolution.title}"?`)) {
      onDelete(resolution.id);
    }
  };

  return (
    <div className="resolution-card">
      {resolution.visionImage && (
        <div className="card-vision-image">
          <img src={resolution.visionImage} alt={`Vision for ${resolution.title}`} />
        </div>
      )}

      <div className="card-content">
        <div className="card-header">
          <span className="card-category">{resolution.category}</span>
          {needsCheckIn && (
            <span className="needs-checkin-badge">Check-in needed</span>
          )}
        </div>

        <h3 className="card-title">{resolution.title}</h3>

        {resolution.description && (
          <p className="card-description">{resolution.description}</p>
        )}

        {resolution.target && (
          <div className="card-target">
            <strong>Target:</strong> {resolution.target}
          </div>
        )}

        <div className="card-progress">
          <div className="progress-header">
            <span>Overall Progress</span>
            <span>{getOverallProgress()}%</span>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${getOverallProgress()}%` }}
            />
          </div>
        </div>

        {currentCheckIn && (
          <div className="current-status">
            <span>Current Status: </span>
            <span
              className="status-badge"
              style={{ backgroundColor: STATUS_COLORS[currentCheckIn.status] }}
            >
              {STATUS_LABELS[currentCheckIn.status]}
            </span>
          </div>
        )}

        <MonthlyCalendar checkIns={resolution.checkIns || {}} />

        <div className="card-actions">
          <button
            className="btn-checkin"
            onClick={() => onCheckIn(resolution)}
          >
            {needsCheckIn ? 'Add Check-in' : 'Update Check-in'}
          </button>
          <button
            className="btn-progress"
            onClick={() => onViewProgress(resolution)}
          >
            View Progress
          </button>
          <button
            className="btn-edit"
            onClick={() => onEdit(resolution)}
          >
            Edit
          </button>
          <button
            className="btn-delete"
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResolutionCard;
