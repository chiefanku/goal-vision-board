import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  requestNotificationPermission,
  checkIfMonthNeedsCheckIn,
  getNotificationStatus
} from './utils/notifications';

import Dashboard from './components/Dashboard';
import ResolutionCard from './components/ResolutionCard';
import ResolutionForm from './components/ResolutionForm';
import CheckInModal from './components/CheckInModal';
import ProgressChart from './components/ProgressChart';

const INITIAL_DATA = {
  resolutions: [],
  settings: {
    notificationsEnabled: false,
    reminderDay: 15
  }
};

function App() {
  const [data, setData] = useLocalStorage('resolution-tracker', INITIAL_DATA);
  const [view, setView] = useState('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingResolution, setEditingResolution] = useState(null);
  const [checkInResolution, setCheckInResolution] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [progressResolution, setProgressResolution] = useState(null);

  const resolutions = data.resolutions || [];
  const settings = data.settings || INITIAL_DATA.settings;

  useEffect(() => {
    const needsCheckIn = checkIfMonthNeedsCheckIn(resolutions);
    if (needsCheckIn.length > 0 && settings.notificationsEnabled) {
      const notifStatus = getNotificationStatus();
      if (notifStatus === 'granted') {
        // Check already done, just show visual indicator
      }
    }
  }, [resolutions, settings.notificationsEnabled]);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setData(prev => ({
        ...prev,
        settings: { ...prev.settings, notificationsEnabled: true }
      }));
    }
  };

  const handleSaveResolution = (resolution) => {
    setData(prev => {
      const existingIndex = prev.resolutions.findIndex(r => r.id === resolution.id);
      let newResolutions;

      if (existingIndex >= 0) {
        newResolutions = [...prev.resolutions];
        newResolutions[existingIndex] = resolution;
      } else {
        newResolutions = [...prev.resolutions, resolution];
      }

      return { ...prev, resolutions: newResolutions };
    });

    setShowForm(false);
    setEditingResolution(null);
  };

  const handleDeleteResolution = (id) => {
    setData(prev => ({
      ...prev,
      resolutions: prev.resolutions.filter(r => r.id !== id)
    }));
  };

  const handleSaveCheckIn = (resolutionId, month, checkIn) => {
    setData(prev => ({
      ...prev,
      resolutions: prev.resolutions.map(r => {
        if (r.id === resolutionId) {
          return {
            ...r,
            checkIns: {
              ...r.checkIns,
              [month]: checkIn
            }
          };
        }
        return r;
      })
    }));

    setCheckInResolution(null);
    setSelectedMonth(null);
  };

  const handleEditResolution = (resolution) => {
    setEditingResolution(resolution);
    setShowForm(true);
  };

  const handleCheckIn = (resolution, month = null) => {
    setCheckInResolution(resolution);
    setSelectedMonth(month);
  };

  const handleViewProgress = (resolution) => {
    setProgressResolution(resolution);
  };

  const needsCheckInCount = checkIfMonthNeedsCheckIn(resolutions).length;
  const notificationStatus = getNotificationStatus();

  return (
    <div className="app">
      <header className="app-header">
        <h1>New Year Resolution Tracker</h1>
        <p className="year-badge">{new Date().getFullYear()}</p>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
          onClick={() => setView('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`nav-btn ${view === 'resolutions' ? 'active' : ''}`}
          onClick={() => setView('resolutions')}
        >
          My Resolutions
          {needsCheckInCount > 0 && (
            <span className="badge">{needsCheckInCount}</span>
          )}
        </button>
        <button
          className="nav-btn add-btn"
          onClick={() => {
            setEditingResolution(null);
            setShowForm(true);
          }}
        >
          + Add Resolution
        </button>
      </nav>

      {notificationStatus !== 'granted' && notificationStatus !== 'unsupported' && (
        <div className="notification-banner">
          <p>Enable notifications to get monthly check-in reminders</p>
          <button onClick={handleEnableNotifications}>
            Enable Notifications
          </button>
        </div>
      )}

      <main className="app-main">
        {view === 'dashboard' && (
          <Dashboard resolutions={resolutions} />
        )}

        {view === 'resolutions' && (
          <div className="resolutions-view">
            {resolutions.length === 0 ? (
              <div className="empty-state">
                <h2>No Resolutions Yet</h2>
                <p>Start your journey by adding your first resolution!</p>
                <button
                  className="btn-primary"
                  onClick={() => setShowForm(true)}
                >
                  Add Your First Resolution
                </button>
              </div>
            ) : (
              <div className="resolutions-grid">
                {resolutions.map(resolution => (
                  <ResolutionCard
                    key={resolution.id}
                    resolution={resolution}
                    onEdit={handleEditResolution}
                    onDelete={handleDeleteResolution}
                    onCheckIn={handleCheckIn}
                    onViewProgress={handleViewProgress}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {showForm && (
        <ResolutionForm
          editingResolution={editingResolution}
          onSave={handleSaveResolution}
          onCancel={() => {
            setShowForm(false);
            setEditingResolution(null);
          }}
        />
      )}

      {checkInResolution && (
        <CheckInModal
          resolution={checkInResolution}
          selectedMonth={selectedMonth}
          onSave={handleSaveCheckIn}
          onClose={() => {
            setCheckInResolution(null);
            setSelectedMonth(null);
          }}
        />
      )}

      {progressResolution && (
        <ProgressChart
          resolution={progressResolution}
          onClose={() => setProgressResolution(null)}
        />
      )}

      <footer className="app-footer">
        <p>Track your goals. Achieve your dreams.</p>
      </footer>
    </div>
  );
}

export default App;
