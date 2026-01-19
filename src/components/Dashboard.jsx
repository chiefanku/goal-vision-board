import React from 'react';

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

function Dashboard({ resolutions }) {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const stats = {
    total: resolutions.length,
    completed: 0,
    onTrack: 0,
    needsAttention: 0,
    pendingCheckIn: 0
  };

  resolutions.forEach(resolution => {
    const latestCheckIn = resolution.checkIns?.[currentMonth];
    if (!latestCheckIn) {
      stats.pendingCheckIn++;
    } else {
      switch (latestCheckIn.status) {
        case 'completed':
          stats.completed++;
          break;
        case 'on-track':
        case 'in-progress':
          stats.onTrack++;
          break;
        case 'struggling':
        case 'not-started':
          stats.needsAttention++;
          break;
      }
    }
  });

  const getOverallProgress = (resolution) => {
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

  if (resolutions.length === 0) {
    return (
      <div className="dashboard empty-state">
        <h2>Welcome to Your Resolution Tracker!</h2>
        <p>Start by adding your first New Year resolution.</p>
        <p>Track your progress throughout the year with monthly check-ins.</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Total Resolutions</span>
        </div>
        <div className="stat-card completed">
          <span className="stat-number">{stats.completed}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat-card on-track">
          <span className="stat-number">{stats.onTrack}</span>
          <span className="stat-label">On Track</span>
        </div>
        <div className="stat-card needs-attention">
          <span className="stat-number">{stats.needsAttention}</span>
          <span className="stat-label">Needs Attention</span>
        </div>
      </div>

      {stats.pendingCheckIn > 0 && (
        <div className="pending-checkin-alert">
          <span className="alert-icon">!</span>
          <span>
            {stats.pendingCheckIn} resolution{stats.pendingCheckIn > 1 ? 's' : ''} need{stats.pendingCheckIn === 1 ? 's' : ''} a check-in this month
          </span>
        </div>
      )}

      <div className="progress-overview">
        <h3>Progress Overview</h3>
        {resolutions.map(resolution => (
          <div key={resolution.id} className="progress-item">
            <div className="progress-header">
              <span className="progress-title">{resolution.title}</span>
              <span className="progress-percent">{getOverallProgress(resolution)}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{ width: `${getOverallProgress(resolution)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="status-legend">
        <h4>Status Legend</h4>
        <div className="legend-items">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <div key={key} className="legend-item">
              <span
                className="legend-color"
                style={{ backgroundColor: STATUS_COLORS[key] }}
              />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
