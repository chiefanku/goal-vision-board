import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CATEGORIES = [
  'Health & Fitness',
  'Career & Education',
  'Finance',
  'Relationships',
  'Personal Growth',
  'Hobbies & Creativity',
  'Other'
];

function ResolutionForm({ onSave, onCancel, editingResolution }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    target: '',
    category: CATEGORIES[0],
    visionImage: ''
  });

  useEffect(() => {
    if (editingResolution) {
      setFormData({
        title: editingResolution.title || '',
        description: editingResolution.description || '',
        target: editingResolution.target || '',
        category: editingResolution.category || CATEGORIES[0],
        visionImage: editingResolution.visionImage || ''
      });
    }
  }, [editingResolution]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, visionImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, visionImage: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('Please enter a resolution title');
      return;
    }

    const resolution = {
      id: editingResolution?.id || uuidv4(),
      ...formData,
      createdAt: editingResolution?.createdAt || new Date().toISOString().split('T')[0],
      checkIns: editingResolution?.checkIns || {}
    };

    onSave(resolution);
  };

  return (
    <div className="resolution-form-overlay">
      <form className="resolution-form" onSubmit={handleSubmit}>
        <h2>{editingResolution ? 'Edit Resolution' : 'Add New Resolution'}</h2>

        <div className="form-group">
          <label htmlFor="title">Resolution Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Exercise 3x per week"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your resolution and why it matters to you..."
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="target">Target/Goal</label>
          <input
            type="text"
            id="target"
            name="target"
            value={formData.target}
            onChange={handleChange}
            placeholder="e.g., Lose 20 lbs, Read 24 books"
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Vision Board Image (optional)</label>
          <p className="form-hint">Add an inspiring image that represents your goal</p>

          {formData.visionImage ? (
            <div className="image-preview">
              <img src={formData.visionImage} alt="Vision board preview" />
              <button
                type="button"
                className="remove-image-btn"
                onClick={handleRemoveImage}
              >
                Remove Image
              </button>
            </div>
          ) : (
            <div className="image-upload">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                id="vision-image"
              />
              <label htmlFor="vision-image" className="upload-label">
                Click to upload image
              </label>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {editingResolution ? 'Save Changes' : 'Add Resolution'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ResolutionForm;
