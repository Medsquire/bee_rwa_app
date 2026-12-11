import React, { useState } from 'react';
import { useRwa } from '../context/RwaContext';
import { 
  PlusCircle, 
  Upload, 
  AlertTriangle, 
  Building2, 
  MapPin, 
  ShieldAlert, 
  CheckCircle2,
  FileCheck
} from 'lucide-react';

export const SubmitComplaint = () => {
  const { apartments, currentUser, serviceCategories, submitComplaint, setActiveTab } = useRwa();

  const getInitialApartment = () => {
    if (currentUser?.tower?.includes('2')) return 'Tower-2';
    if (currentUser?.tower?.includes('3')) return 'Tower-3';
    return 'Tower-1';
  };

  const defaultCategories = [
    'Housekeeping and Cleaning',
    'Security Services',
    'Facility Management',
    'Electrical Maintenance',
    'Plumbing',
    'HVAC / Air Conditioning',
    'Fire Safety and Fire Protection Systems',
    'Lift / Elevator Maintenance',
    'DG Set / Generator Maintenance',
    'STP / WTP / Water Treatment',
    'Landscaping and Gardening',
    'Pest Control',
    'Civil Works and Carpentry',
    'Painting and Waterproofing',
    'IT, Networking and CCTV',
    'Access Control and Intercom',
    'Waste Management',
    'Swimming Pool Maintenance',
    'Gym / Clubhouse Equipment Maintenance',
    'Appliance Repair',
    'Moving and Relocation',
    'Property Leasing / Real Estate Services',
    'Other'
  ];

  const categories = (serviceCategories && serviceCategories.length > 0)
    ? serviceCategories
    : defaultCategories;

  const apartmentOptions = (apartments || []).map((a) => ({
    id: String(a.id || ''),
    name: a.name || a.propertyName || a.apartmentName || String(a.id || 'Property')
  }));

  const [formData, setFormData] = useState({
    title: '',
    category: categories[0] || 'Lift / Elevator Maintenance',
    apartment: apartmentOptions[0]?.name || 'Golden Apartment',
    location: '',
    priority: 'Normal',
    description: '',
    hasAttachment: false,
    attachmentFile: null
  });

  const [errors, setErrors] = useState({});
  const [submittedId, setSubmittedId] = useState(null);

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
      setSubmittedId(res.data?.serviceRequestId || res.data?.sourceRequestId || 'Registered');
    } else if (res?.error) {
      setErrors({ submit: res.error });
    }
  };

  if (submittedId) {
    return (
      <div className="glass-card" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center', padding: '36px' }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          color: 'var(--success)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px'
        }}>
          <CheckCircle2 size={38} />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '6px' }}>Complaint Registered!</h2>
        <span className="badge badge-warning" style={{ fontSize: '0.875rem', padding: '6px 14px', marginBottom: '16px' }}>
          Ticket #{submittedId}
        </span>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5, marginBottom: '24px' }}>
          Your service request has been transmitted to Vice President Operations and technical maintenance contractors.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button 
            className="btn btn-primary"
            onClick={() => setActiveTab('complaints')}
          >
            Track in Complaints Board
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => {
              setSubmittedId(null);
              setFormData({
                title: '',
                category: categories[0] || 'Housekeeping and Cleaning',
                apartment: apartmentOptions[0]?.name || getInitialApartment(),
                location: '',
                priority: 'Normal',
                description: '',
                hasAttachment: false,
                attachmentFile: null
              });
            }}
          >
            Log Another Complaint
          </button>
        </div>
      </div>
    );
  }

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
