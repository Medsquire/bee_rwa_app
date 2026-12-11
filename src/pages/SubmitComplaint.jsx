import React, { useState, useEffect, useMemo } from 'react';
import { useRwa } from '../context/RwaContext';
import rwaApi from '../services/rwaApi';
import { 
  PlusCircle, 
  Upload
} from 'lucide-react';

export const SubmitComplaint = () => {
  const { apartments, issueCategories, submitComplaint, setActiveTab } = useRwa();
  const [liveIssueCategories, setLiveIssueCategories] = useState(issueCategories || []);

  useEffect(() => {
    if (Array.isArray(issueCategories) && issueCategories.length > 0) {
      setLiveIssueCategories(issueCategories);
      return;
    }
    let cancelled = false;
    rwaApi.getIssueCategories('Active')
      .then((cats) => {
        if (!cancelled && Array.isArray(cats)) setLiveIssueCategories(cats);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [issueCategories]);

  const categories = useMemo(() => {
    const rwaMain = (liveIssueCategories || []).find((c) =>
      String(c.name || '').toLowerCase().includes('rwa')
    );
    const subs = Array.isArray(rwaMain?.subCategories) ? rwaMain.subCategories : [];
    return subs.map((s) => s.name).filter(Boolean);
  }, [liveIssueCategories]);

  const apartmentOptions = (apartments || []).map((a) => ({
    id: String(a.id || ''),
    name: a.name || a.propertyName || a.apartmentName || String(a.id || 'Property')
  }));

  const [formData, setFormData] = useState({
    title: '',
    category: categories[0] || '',
    apartment: apartmentOptions[0]?.name || 'Golden Apartment',
    location: '',
    priority: 'Normal',
    description: '',
    hasAttachment: false,
    attachmentFile: null
  });

  useEffect(() => {
    if (categories.length > 0 && !categories.includes(formData.category)) {
      setFormData((prev) => ({ ...prev, category: categories[0] }));
    }
  }, [categories, formData.category]);

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Complaint Title is required';
    if (!formData.category) errs.category = 'Category is required';
    if (!formData.priority) errs.priority = 'Priority is required';
    if (!formData.apartment) errs.apartment = 'Apartment Complex is required';
    if (!formData.location.trim()) errs.location = 'Specific location / affected area is required';
    if (!formData.description.trim() || formData.description.length < 15) {
      errs.description = 'Please provide detailed description (at least 15 characters)';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrs = validate();
    if (Object.keys(validationErrs).length > 0) {
      setErrors(validationErrs);
      return;
    }
    setErrors({});

    const matchedApt = apartmentOptions.find((a) => a.name === formData.apartment);
    const res = await submitComplaint({
      ...formData,
      propertyId: matchedApt?.id || undefined,
      apartmentName: matchedApt?.name || formData.apartment,
      complaintScope: 'Common Area',
      tower: formData.apartment.includes('1') ? 'Golden Tower 1' :
             formData.apartment.includes('2') ? 'Golden Tower 2' :
             formData.apartment.includes('3') ? 'Golden Tower 3' : 'Common Area',
      hasAttachment: !!formData.attachmentFile || formData.hasAttachment
    });

    if (res?.success) {
      setActiveTab('complaints');
    } else if (res?.error) {
      setErrors({ submit: res.error });
    }
  };

  return (
    <div style={{ maxWidth: '1150px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Submit Common Area Complaint</h1>
      </div>

      <div 
        className="glass-card"
        style={{
          border: '2px solid #16A34A',
          borderRadius: '16px',
          padding: 'clamp(24px, 3.5vw, 40px)',
          boxShadow: '0 4px 20px rgba(22, 163, 74, 0.08), 0 1px 3px rgba(0, 0, 0, 0.05)',
          backgroundColor: 'var(--card-bg, #FFFFFF)'
        }}
      >
        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Complaint Title <span className="required">*</span></label>
            <input 
              type="text" 
              placeholder="e.g. Passenger Lift #2 sensor error or Water pressure low in B-Wing" 
              className="form-control"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              required
            />
            {errors.title && <div className="form-error">{errors.title}</div>}
          </div>

          {/* Category & Priority */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category <span className="required">*</span></label>
              <select 
                className="form-control"
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && <div className="form-error">{errors.category}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select 
                className="form-control"
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value })}
              >
                <option value="Normal">⚡ Normal </option>
                <option value="Urgent">🚨 Urgent </option>
              </select>
              {errors.priority && <div className="form-error">{errors.priority}</div>}
            </div>
          </div>

          {/* Apartment & Location */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Apartment Complex <span className="required">*</span></label>
              <select 
                className="form-control"
                value={formData.apartment}
                onChange={e => setFormData({ ...formData, apartment: e.target.value })}
                required
              >
                {apartmentOptions.map((apt) => (
                  <option key={apt.id || apt.name} value={apt.name}>{apt.name}</option>
                ))}
                <option value="Common Area">Common Area</option>
              </select>
              {errors.apartment && <div className="form-error">{errors.apartment}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Specific Location <span className="required">*</span></label>
              <input 
                type="text" 
                placeholder="e.g. Tower A Floor 6 Lift Lobby, Central Park North" 
                className="form-control"
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                required
              />
              {errors.location && <div className="form-error">{errors.location}</div>}
            </div>
          </div>

          {/* Detailed Description */}
          <div className="form-group">
            <label className="form-label">Detailed Description of Problem <span className="required">*</span></label>
            <textarea 
              rows={4}
              className="form-control"
              placeholder="Describe symptoms, when it started, error codes on display, or any safety precautions taken..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              required
            />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>

          {/* Image Attachment UI */}
          <div className="form-group">
            <label className="form-label">Attach Photo</label>
            <div style={{
              border: '2px dashed var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              textAlign: 'center',
              backgroundColor: 'var(--bg-hover)',
              cursor: 'pointer'
            }}>
              <Upload size={24} style={{ color: 'var(--electric-blue)', margin: '0 auto 6px' }} />
              <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                {formData.attachmentFile ? formData.attachmentFile.name : 'Click to attach image or snapshot (PNG, JPG)'}
              </div>
              <input 
                type="file" 
                accept="image/*"
                style={{ display: 'none' }} 
                id="complaint-photo"
                onChange={e => {
                  if (e.target.files?.[0]) {
                    setFormData({ 
                      ...formData, 
                      attachmentFile: e.target.files[0],
                      hasAttachment: true 
                    });
                  }
                }}
              />
              <label 
                htmlFor="complaint-photo" 
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '10px', display: 'inline-block', cursor: 'pointer' }}
              >
                Browse Photo
              </label>
            </div>
          </div>

          {errors.submit && <div className="form-error" style={{ marginBottom: '12px' }}>{errors.submit}</div>}

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px' }}>
              <PlusCircle size={18} /> Submit Complaint Ticket
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setActiveTab('complaints')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
