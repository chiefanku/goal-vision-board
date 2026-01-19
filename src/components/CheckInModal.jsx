import React, { useState, useEffect } from 'react';

const STATUS_OPTIONS = [
  { value: 'not-started', label: 'Not Started', color: '#9e9e9e' },
  { value: 'in-progress', label: 'In Progress', color: '#2196f3' },
  { value: 'on-track', label: 'On Track', color: '#4caf50' },
  { value: 'completed', label: 'Completed', color: '#8bc34a' },
  { value: 'struggling', label: 'Struggling', color: '#ff9800' }
];

function CheckInModal({ resolution, onSave, onClose, selectedMonth }) {
  const month = selectedMonth || new Date().toISOString().slice(0, 7);
  const existingCheckIn = resolution.checkIns?.[month];

  const [formData, setFormData] = useState({
    status: 'in-progress',
    notes: '',
    photo: ''
  });

  useEffect(() => {
    if (existingCheckIn) {
      setFormData({
        status: existingCheckIn.status || 'in-progress',
        notes: existingCheckIn.notes || '',
        photo: existingCheckIn.photo || ''
      });
    }
  }, [existingCheckIn]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setFormData(prev => ({ ...prev, photo: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const checkIn = {
      status: formData.status,
      notes: formData.notes,
      photo: formData.photo,
      date: new Date().toISOString().split('T')[0]
    };

    onSave(resolution.id, month, checkIn);
  };

  const monthName = new Date(month + '-01').toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>&times;</button>

        <h2>Monthly Check-in</h2>
        <h3>{resolution.title}</h3>
        <p className="month-label">{monthName}</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Progress Status</label>
            <div className="status-options">
              {STATUS_OPTIONS.map(option => (
                <label
                  key={option.value}
                  className={`status-option ${formData.status === option.value ? 'selected' : ''}`}
                  style={{
                    borderColor: formData.status === option.value ? option.color : 'transparent',
                    backgroundColor: formData.status === option.value ? `${option.color}20` : 'transparent'
                  }}
                >
                  <input
                    type="radio"
                    name="status"
                    value={option.value}
                    checked={formData.status === option.value}
                    onChange={handleChange}
                  />
                  <span
                    className="status-dot"
                    style={{ backgroundColor: option.color }}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Notes / Journal Entry</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="How's it going? What progress have you made? Any challenges?"
              rows={5}
            />
          </div>

          <div className="form-group">
            <label>Progress Photo (optional)</label>

            {formData.photo ? (
              <div className="image-preview">
                <img src={formData.photo} alt="Progress" />
                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={handleRemovePhoto}
                >
                  Remove Photo
                </button>
              </div>
            ) : (
              <div className="image-upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  id="progress-photo"
                />
                <label htmlFor="progress-photo" className="upload-label">
                  Click to upload progress photo
                </label>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Check-in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CheckInModal;
