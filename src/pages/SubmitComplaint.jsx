import React, { useState, useEffect, useMemo } from 'react';
import { useRwa } from '../context/RwaContext';
import rwaApi from '../services/rwaApi';
import { isBlockAccessible } from '../utils/propertyHierarchy';
import { 
  PlusCircle, 
  Upload,
  Plus,
  X
} from 'lucide-react';

export const SubmitComplaint = () => {
  const { apartments, assignedTowers = [], isTowerRestricted = false, issueCategories, submitComplaint, setActiveTab } = useRwa();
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
    category: '',
    apartment: apartmentOptions[0]?.name || 'Golden Apartment',
    location: '',
    floor: '',
    commonAreaText: '',
    priority: 'Normal',
    description: '',
    hasAttachment: false,
    attachmentFiles: []
  });

  const [towerOptions, setTowerOptions] = useState([]);
  const [towerBlocks, setTowerBlocks] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (formData.category && categories.length > 0 && !categories.includes(formData.category)) {
      setFormData((prev) => ({ ...prev, category: '' }));
    }
  }, [categories, formData.category]);

  useEffect(() => {
    if (formData.apartment === 'Common Area') {
      setTowerBlocks([]);
      setTowerOptions(['Common Area', 'All Towers']);
      setFormData((prev) => ({ ...prev, location: 'Common Area', floor: '' }));
      return;
    }

    const matchedApt = apartmentOptions.find((a) => a.name === formData.apartment);
    if (!matchedApt?.id) {
      setTowerBlocks([]);
      setTowerOptions(['Tower 1', 'Tower 2', 'Tower 3', 'Common Area']);
      return;
    }

    let cancelled = false;
    rwaApi.getPropertyBlocks(matchedApt.id)
      .then((blocks) => {
        if (cancelled) return;
        const blockList = Array.isArray(blocks) ? blocks : [];
        const accessibleBlocks = blockList.filter((b) => isBlockAccessible(b, matchedApt.id, assignedTowers));
        setTowerBlocks(accessibleBlocks);
        const names = accessibleBlocks
          .map((b) => b.name || b.code)
          .filter(Boolean);
        const list = isTowerRestricted
          ? (names.length > 0 ? names : assignedTowers.map((t) => t.blockName).filter(Boolean))
          : (names.length > 0 ? [...names, 'Common Area'] : ['Tower 1', 'Tower 2', 'Tower 3', 'Common Area']);
        setTowerOptions(list);
        setFormData((prev) => ({
          ...prev,
          location: list.includes(prev.location) ? prev.location : (list[0] || ''),
          floor: list.includes(prev.location) ? prev.floor : ''
        }));
      })
      .catch(() => {
        if (!cancelled) {
          setTowerBlocks([]);
          const fallback = ['Tower 1', 'Tower 2', 'Tower 3', 'Common Area'];
          setTowerOptions(fallback);
          setFormData((prev) => ({
            ...prev,
            location: fallback.includes(prev.location) ? prev.location : fallback[0],
            floor: ''
          }));
        }
      });

    return () => { cancelled = true; };
  }, [formData.apartment, apartments, assignedTowers, isTowerRestricted]);

  const isCommonAreaSelected = String(formData.location || '').trim().toLowerCase() === 'common area';

  const floorOptions = useMemo(() => {
    if (isCommonAreaSelected || !formData.location) return [];
    const matchedBlock = (towerBlocks || []).find(
      (b) => String(b.name || b.code || '').trim().toLowerCase() === String(formData.location || '').trim().toLowerCase()
    );
    if (matchedBlock && Array.isArray(matchedBlock.floors) && matchedBlock.floors.length > 0) {
      return matchedBlock.floors
        .slice()
        .sort((a, b) => Number(a.floorNumber || 0) - Number(b.floorNumber || 0))
        .map((fl) => fl.name || `Floor ${fl.floorNumber}`)
        .filter(Boolean);
    }
    const count = Number(matchedBlock?.floorsCount || 40);
    return Array.from({ length: count }, (_, idx) => `Floor ${idx + 1}`);
  }, [towerBlocks, formData.location, isCommonAreaSelected]);

  const [errors, setErrors] = useState({});

  const fileToDataUrl = (file) => new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

  const MAX_IMAGES = 5;

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files || []).filter(
      (f) => f.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp)$/i.test(f.name)
    );
    if (files.length === 0) return;

    const remaining = MAX_IMAGES - formData.attachmentFiles.length;
    if (remaining <= 0) {
      setErrors((prev) => ({ ...prev, attachments: `Maximum ${MAX_IMAGES} images allowed.` }));
      e.target.value = '';
      return;
    }

    const filesToAdd = files.slice(0, remaining);
    if (files.length > remaining) {
      setErrors((prev) => ({ ...prev, attachments: `Only ${MAX_IMAGES} images can be uploaded.` }));
    } else {
      setErrors((prev) => {
        if (!prev.attachments) return prev;
        const { attachments: _removed, ...rest } = prev;
        return rest;
      });
    }

    const newItems = filesToAdd.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      fileName: file.name,
      previewUrl: URL.createObjectURL(file)
    }));

    setFormData((prev) => ({
      ...prev,
      attachmentFiles: [...prev.attachmentFiles, ...newItems].slice(0, MAX_IMAGES),
      hasAttachment: true
    }));
    e.target.value = '';
  };

  const handleRemoveFile = (id) => {
    setErrors((prev) => {
      if (!prev.attachments) return prev;
      const { attachments: _removed, ...rest } = prev;
      return rest;
    });
    setFormData((prev) => {
      const target = prev.attachmentFiles.find((f) => f.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      const next = prev.attachmentFiles.filter((f) => f.id !== id);
      return {
        ...prev,
        attachmentFiles: next,
        hasAttachment: next.length > 0
      };
    });
  };

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Complaint Title is required';
    if (!formData.category) errs.category = 'Category is required';
    if (!formData.priority) errs.priority = 'Priority is required';
    if (!formData.apartment) errs.apartment = 'Apartment Complex is required';
    if (!formData.location.trim()) errs.location = 'Tower selection is required';
    if (isCommonAreaSelected && !formData.commonAreaText.trim()) {
      errs.commonAreaText = 'Common Area details are required';
    }
    if (!isCommonAreaSelected && !formData.floor) {
      errs.floor = 'Floor selection is required';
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
    setIsSubmitting(true);

    try {
      const uploadedAttachments = await Promise.all(
        (formData.attachmentFiles || []).map(async (item, idx) => {
          let url = '';
          try {
            const uploaded = await rwaApi.uploadFile(item.file);
            url = uploaded?.url || uploaded?.fileUrl || uploaded?.path || '';
          } catch {
            // Fallback to embedded data URL if upload service is unavailable
          }
          if (!url) {
            url = await fileToDataUrl(item.file);
          }
          return {
            id: `att_${Date.now()}_${idx}`,
            fileName: item.fileName,
            url
          };
        })
      );

      const matchedApt = apartmentOptions.find((a) => a.name === formData.apartment);
      const locationDetail = isCommonAreaSelected
        ? formData.commonAreaText.trim()
        : [formData.location, formData.floor].filter(Boolean).join(' • ');

      const res = await submitComplaint({
        ...formData,
        propertyId: matchedApt?.id || undefined,
        apartmentName: matchedApt?.name || formData.apartment,
        complaintScope: 'Common Area',
        tower: formData.location,
        floor: isCommonAreaSelected ? '' : formData.floor,
        placeName: isCommonAreaSelected ? formData.commonAreaText.trim() : locationDetail,
        commonAreaDetail: isCommonAreaSelected ? formData.commonAreaText.trim() : '',
        location: {
          towerName: formData.location,
          floor: isCommonAreaSelected ? '' : formData.floor,
          placeName: locationDetail,
          commonAreaType: isCommonAreaSelected ? formData.commonAreaText.trim() : '',
          description: locationDetail
        },
        attachments: uploadedAttachments.filter((a) => a.url),
        hasAttachment: uploadedAttachments.length > 0
      });

      if (res?.success) {
        formData.attachmentFiles.forEach((f) => {
          if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
        });
        setActiveTab('complaints');
      } else if (res?.error) {
        setErrors({ submit: res.error });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '1150px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Raise Service Request</h1>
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
                <option value="">Select Category</option>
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
              <label className="form-label">Towers <span className="required">*</span></label>
              <select
                className="form-control"
                value={formData.location}
                onChange={e => setFormData({
                  ...formData,
                  location: e.target.value,
                  floor: '',
                  commonAreaText: e.target.value === 'Common Area' ? formData.commonAreaText : ''
                })}
                required
              >
                {towerOptions.map((towerName) => (
                  <option key={towerName} value={towerName}>{towerName}</option>
                ))}
              </select>
              {errors.location && <div className="form-error">{errors.location}</div>}
            </div>
          </div>

          {/* Floor Dropdown (for Tower selection) OR Common Area Text Field */}
          {isCommonAreaSelected ? (
            <div className="form-group">
              <label className="form-label">Common Area <span className="required">*</span></label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter common area details (e.g. Main Gate, Swimming Pool, Banquet Hall, Park...)"
                value={formData.commonAreaText}
                onChange={e => setFormData({ ...formData, commonAreaText: e.target.value })}
                required
              />
              {errors.commonAreaText && <div className="form-error">{errors.commonAreaText}</div>}
            </div>
          ) : (
            <div className="form-group">
              <label className="form-label">Floor <span className="required">*</span></label>
              <select
                className="form-control"
                value={formData.floor}
                onChange={e => setFormData({ ...formData, floor: e.target.value })}
                required
              >
                <option value="">-- Select Floor --</option>
                {floorOptions.map((fl) => (
                  <option key={fl} value={fl}>{fl}</option>
                ))}
              </select>
              {errors.floor && <div className="form-error">{errors.floor}</div>}
            </div>
          )}

          {/* Detailed Description */}
          <div className="form-group">
            <label className="form-label">Detailed Description of Problem</label>
            <textarea 
              rows={4}
              className="form-control"
              placeholder="Describe symptoms, when it started, error codes on display, or any safety precautions taken..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
            {errors.description && <div className="form-error">{errors.description}</div>}
          </div>

          {/* Image Attachment UI (Multiple Images, Max 5) */}
          <div className="form-group">
            <label className="form-label">Attach Photos (Max 5)</label>
            <div style={{
              border: '1.5px dashed var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '18px 20px',
              backgroundColor: 'var(--bg-hover)',
              width: '100%',
              minHeight: '132px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: formData.attachmentFiles.length === 0 ? 'center' : 'flex-start'
            }}>
              <input 
                type="file" 
                accept="image/*"
                multiple
                style={{ display: 'none' }} 
                id="complaint-photo"
                onChange={handleFilesSelected}
              />

              {formData.attachmentFiles.length === 0 ? (
                <label
                  htmlFor="complaint-photo"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    width: '100%',
                    padding: '14px 0',
                    margin: 0
                  }}
                >
                  <Upload size={24} style={{ color: 'var(--electric-blue)' }} />
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Click to attach image (PNG, JPG — up to 5 images)
                  </span>
                </label>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  width: '100%'
                }}>
                  {formData.attachmentFiles.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        position: 'relative',
                        width: '88px',
                        height: '88px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--card-bg, #FFFFFF)',
                        flexShrink: 0
                      }}
                      title={item.fileName}
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.fileName}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(item.id)}
                        title="Remove image"
                        style={{
                          position: 'absolute',
                          top: '4px',
                          right: '4px',
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          border: 'none',
                          backgroundColor: 'rgba(15, 23, 42, 0.78)',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          padding: 0
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}

                  {formData.attachmentFiles.length < MAX_IMAGES && (
                    <label
                      htmlFor="complaint-photo"
                      title={`Add more images (${formData.attachmentFiles.length}/${MAX_IMAGES})`}
                      style={{
                        width: '88px',
                        height: '88px',
                        borderRadius: '8px',
                        border: '1.5px dashed var(--electric-blue)',
                        backgroundColor: 'rgba(59, 130, 246, 0.06)',
                        color: 'var(--electric-blue)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                        margin: 0
                      }}
                    >
                      <Plus size={24} />
                    </label>
                  )}
                </div>
              )}
            </div>
            {errors.attachments && <div className="form-error">{errors.attachments}</div>}
          </div>

          {errors.submit && <div className="form-error" style={{ marginBottom: '12px' }}>{errors.submit}</div>}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setActiveTab('complaints')}
              style={{ padding: '9px 20px', fontWeight: 600 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ padding: '9px 24px', fontWeight: 600 }}
            >
              <PlusCircle size={16} /> {isSubmitting ? 'Submitting...' : 'Raise Service Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
