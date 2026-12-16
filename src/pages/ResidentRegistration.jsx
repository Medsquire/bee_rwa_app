import React, { useState, useMemo, useEffect } from 'react';
import { useRwa } from '../context/RwaContext';
import { sanitizePhone10, isValidPhone10 } from '../utils/phoneUtils';
import rwaApi from '../services/rwaApi';
import { fetchPropertyBlocksMap, normalizeBlockHierarchy, extractBlockFlats, summarizeResidentOccupancy, isBlockAccessible } from '../utils/propertyHierarchy';
import {
  UserPlus,
  CheckCircle2
} from 'lucide-react';

export const ResidentRegistration = () => {
  const {
    apartments = [],
    assignedTowers = [],
    isTowerRestricted = false,
    selectedApartment,
    residents = [],
    propertyBlocksMap = {},
    setPropertyBlocksMap,
    submitRegistration,
    setActiveTab
  } = useRwa();

  const initialProperty = useMemo(() => {
    const matched = apartments.find(
      (a) => a.name === selectedApartment || String(a.id) === String(selectedApartment)
    );
    return matched || apartments[0] || null;
  }, [apartments, selectedApartment]);

  const [formData, setFormData] = useState({
    propertyId: '',
    apartment: '',
    tower: '',
    towerCode: '',
    fullName: '',
    email: '',
    phone: '',
    residentType: 'Flat Owner',
    flatNumber: '',
    ownerName: '',
    docType: 'Sale Deed / Title Deed',
    docFile: null,
    remarks: ''
  });

  const [selectedFloor, setSelectedFloor] = useState('All');
  const [isCustomFlat, setIsCustomFlat] = useState(false);
  const [errors, setErrors] = useState({});
  const [submittedId, setSubmittedId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Derive active property cleanly without synchronous setState in effects
  const activeProperty = useMemo(() => {
    if (formData.propertyId) {
      return apartments.find((a) => String(a.id) === String(formData.propertyId)) || null;
    }
    return initialProperty || apartments[0] || null;
  }, [apartments, formData.propertyId, initialProperty]);
  const activePropertyId = activeProperty ? String(activeProperty.id) : '';
  const activeApartmentName = activeProperty?.name || formData.apartment || '';

  // Ensure live blocks / floors / flats metadata is hydrated for all scoped community apartments
  useEffect(() => {
    if (!Array.isArray(apartments) || apartments.length === 0) return;
    const missingProps = apartments.filter((apt) => !propertyBlocksMap[String(apt.id || '')]);
    if (missingProps.length === 0) return;
    let cancelled = false;
    fetchPropertyBlocksMap(missingProps, rwaApi.getPropertyBlocks).then((nextMap) => {
      if (cancelled || Object.keys(nextMap).length === 0) return;
      if (setPropertyBlocksMap) {
        setPropertyBlocksMap((prev) => ({ ...prev, ...nextMap }));
      }
    });
    return () => { cancelled = true; };
  }, [apartments, propertyBlocksMap, setPropertyBlocksMap]);

  // Step 2a: Towers / Blocks for the chosen Apartment Complex (scoped by RWA tower access)
  const towerOptions = useMemo(() => {
    if (!activeProperty) return [];
    const propId = String(activeProperty.id || '');
    const cached = propertyBlocksMap[propId];
    const list = (Array.isArray(cached) && cached.length > 0)
      ? cached
      : normalizeBlockHierarchy(activeProperty.blocks || activeProperty.towers || []);
    return list.filter((blk) => isBlockAccessible(blk, propId, assignedTowers));
  }, [activeProperty, propertyBlocksMap, assignedTowers]);

  const selectedTowerObj = useMemo(() => {
    if (towerOptions.length === 0) return null;
    if (formData.towerCode) {
      return towerOptions.find((t) => (t.code || t.id || t.name) === formData.towerCode) || towerOptions[0];
    }
    return towerOptions[0];
  }, [towerOptions, formData.towerCode]);
  const activeTowerCode = selectedTowerObj ? (selectedTowerObj.code || selectedTowerObj.id || selectedTowerObj.name) : '';
  const activeTowerName = selectedTowerObj?.name || formData.tower || '';

  const maxFloors = selectedTowerObj?.floorsCount || 1;

  // Step 2c: Flats for the chosen Tower (across all floors in that tower)
  const availableFlats = useMemo(
    () => extractBlockFlats(selectedTowerObj, 'All'),
    [selectedTowerObj]
  );

  // Filter flats by chosen floor
  const filteredFlats = useMemo(() => {
    if (selectedFloor === 'All') return availableFlats;
    return availableFlats.filter((f) => String(f.floor) === String(selectedFloor));
  }, [availableFlats, selectedFloor]);

  // Scoped primary allottee lookup map keyed by property + tower + flat number
  const residentMap = useMemo(() => {
    const map = new Map();
    const { primaryResidents } = summarizeResidentOccupancy(residents || []);
    primaryResidents.forEach((r) => {
      const propId = String(r.propertyId || '');
      const towName = String(r.tower || '').trim().toLowerCase();
      const flatNo = String(r.flat || '').trim().toLowerCase();
      if (flatNo) {
        map.set(`${propId}|${towName}|${flatNo}`, r);
      }
    });
    return map;
  }, [residents]);

  const findFlatResident = (flatNo) => {
    if (!flatNo) return null;
    const key = `${activePropertyId}|${String(activeTowerName).trim().toLowerCase()}|${String(flatNo).trim().toLowerCase()}`;
    return residentMap.get(key) || null;
  };

  const handleApartmentChange = (e) => {
    const newPropId = e.target.value;
    const matchedApt = apartments.find((a) => String(a.id) === String(newPropId));
    setFormData((prev) => ({
      ...prev,
      propertyId: newPropId,
      apartment: matchedApt?.name || '',
      tower: '',
      towerCode: '',
      flatNumber: '',
      ownerName: ''
    }));
    setSelectedFloor('All');
    setIsCustomFlat(false);
    setErrors((prev) => ({ ...prev, apartment: null, tower: null, flatNumber: null }));
  };

  const handleTowerChange = (e) => {
    const newCode = e.target.value;
    const matchedTower = towerOptions.find((t) => (t.code || t.id || t.name) === newCode);
    setFormData((prev) => ({
      ...prev,
      towerCode: newCode,
      tower: matchedTower?.name || '',
      flatNumber: '',
      ownerName: ''
    }));
    setSelectedFloor('All');
    setIsCustomFlat(false);
    setErrors((prev) => ({ ...prev, tower: null, flatNumber: null }));
  };

  const handleFloorChange = (e) => {
    const newFloor = e.target.value;
    setSelectedFloor(newFloor);
    setFormData((prev) => ({ ...prev, flatNumber: '' }));
  };

  const handleFlatSelect = (e) => {
    const val = e.target.value;
    if (val === '__custom__') {
      setIsCustomFlat(true);
      setFormData((prev) => ({ ...prev, flatNumber: '' }));
      return;
    }
    setIsCustomFlat(false);

    const existingResident = findFlatResident(val);
    const ownerName = existingResident?.type === 'Flat Owner' ? existingResident.name : '';

    setFormData((prev) => ({
      ...prev,
      flatNumber: val,
      ownerName: (prev.residentType === 'Tenant' && ownerName && !prev.ownerName) ? ownerName : prev.ownerName
    }));

    if (errors.flatNumber) {
      setErrors((prev) => ({ ...prev, flatNumber: null }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!activePropertyId) errs.apartment = 'Apartment Complex is required';
    if (!isCustomFlat && towerOptions.length > 0 && !activeTowerCode) {
      errs.tower = 'Please select a Tower / Block';
    }
    if (!formData.flatNumber.trim()) errs.flatNumber = 'Please select or enter a Flat / Unit Number';
    if (!formData.fullName.trim()) errs.fullName = 'Full Name is required';
    if (!formData.email.trim() || !formData.email.includes('@')) errs.email = 'Valid Email is required';
    if (!isValidPhone10(formData.phone)) errs.phone = 'Valid 10-digit Phone Number is required';
    if (formData.residentType === 'Tenant' && !formData.ownerName.trim()) {
      errs.ownerName = 'Landlord / Flat Owner name is required for tenant verification';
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
      const docDescription = `${formData.docType} (${formData.docFile ? formData.docFile.name : 'Proof Attached'})`;
      const matchedFlatObj = availableFlats.find((f) => f.flat === formData.flatNumber);
      const effectiveFloor = selectedFloor !== 'All' ? selectedFloor : (matchedFlatObj?.floor || '');
      const newId = await submitRegistration({
        ...formData,
        propertyId: activePropertyId,
        apartment: activeApartmentName,
        tower: activeTowerName,
        towerCode: activeTowerCode,
        floor: effectiveFloor,
        docName: docDescription
      });
      if (newId) {
        setSubmittedId(newId);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="glass-card" style={{ maxWidth: '650px', margin: '40px auto', textAlign: 'center', padding: '40px 32px' }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          color: 'var(--success)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          <CheckCircle2 size={44} />
        </div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '8px' }}>Registration Submitted!</h2>
        <span className="badge badge-warning" style={{ fontSize: '0.875rem', padding: '6px 14px', marginBottom: '16px' }}>
          Application ID: {submittedId} (Pending President Sign-off)
        </span>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6, marginBottom: '24px' }}>
          Thank you, <strong>{formData.fullName}</strong>. Your application for{' '}
          <strong>{formData.flatNumber} ({formData.apartment}{formData.tower ? ` • ${formData.tower}` : ''})</strong> has been placed in the President&apos;s approval desk.
        </p>

        <div style={{ backgroundColor: 'var(--bg-hover)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '28px', fontSize: '0.8125rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '6px' }}>Submission Summary:</div>
          <div>• Resident Type: <strong>{formData.residentType}</strong></div>
          <div>• Location: <strong>{formData.apartment}{formData.tower ? ` • ${formData.tower}` : ''} • Flat {formData.flatNumber}</strong></div>
          <div>• Contact: <strong>{formData.phone} | {formData.email}</strong></div>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              setSubmittedId(null);
              const defApt = initialProperty || apartments[0];
              setFormData({
                propertyId: defApt ? String(defApt.id) : '',
                apartment: defApt?.name || '',
                tower: '',
                towerCode: '',
                fullName: '',
                email: '',
                phone: '',
                residentType: 'Flat Owner',
                flatNumber: '',
                ownerName: '',
                docType: 'Sale Deed / Title Deed',
                docFile: null,
                remarks: ''
              });
              setSelectedFloor('All');
              setIsCustomFlat(false);
            }}
          >
            Submit Another Request
          </button>
          <button className="btn btn-secondary" onClick={() => setActiveTab('residents')}>
            Back to Residence
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1150px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Add Resident</h1>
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
          {/* Step 1: Resident Type */}
          <div style={{ marginBottom: '24px' }}>
            <label className="form-label required">Select Resident Category</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div
                onClick={() => setFormData({ ...formData, residentType: 'Flat Owner', docType: 'Sale Deed / Title Deed' })}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  border: formData.residentType === 'Flat Owner' ? '2px solid var(--electric-blue)' : '1px solid var(--border-color)',
                  backgroundColor: formData.residentType === 'Flat Owner' ? 'rgba(59, 130, 246, 0.08)' : 'var(--bg-elevated)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <input
                  type="radio"
                  checked={formData.residentType === 'Flat Owner'}
                  readOnly
                />
                <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Flat Owner (Purchaser)</div>
              </div>

              <div
                onClick={() => {
                  const existingResident = findFlatResident(formData.flatNumber);
                  const owner = existingResident?.type === 'Flat Owner' ? existingResident.name : '';
                  setFormData({
                    ...formData,
                    residentType: 'Tenant',
                    docType: 'Rental Agreement (11 Months)',
                    ownerName: (!formData.ownerName && owner) ? owner : formData.ownerName
                  });
                }}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  border: formData.residentType === 'Tenant' ? '2px solid var(--electric-blue)' : '1px solid var(--border-color)',
                  backgroundColor: formData.residentType === 'Tenant' ? 'rgba(59, 130, 246, 0.08)' : 'var(--bg-elevated)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <input
                  type="radio"
                  checked={formData.residentType === 'Tenant'}
                  readOnly
                />
                <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Tenant (Leaseholder)</div>
              </div>
            </div>
          </div>

          {/* Step 2: Hierarchical Location Flow: Apartment -> Tower -> Floor -> Flat */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            {/* 2a. Apartment Complex (scoped to community apartments) */}
            <div className="form-group">
              <label className="form-label required">1. Apartment Complex</label>
              <select
                aria-label="Apartment Complex"
                className="form-control"
                value={activePropertyId}
                onChange={handleApartmentChange}
                disabled={isTowerRestricted && apartments.length <= 1}
              >
                <option value="">-- Select Apartment Complex --</option>
                {apartments.map((apt) => (
                  <option key={apt.id || apt.name} value={String(apt.id)}>
                    {apt.name}{apt.totalBlocks ? ` (${apt.totalBlocks} Towers • ${apt.totalFlats || 0} Flats)` : ''}
                  </option>
                ))}
              </select>
              {errors.apartment && <div className="form-error">{errors.apartment}</div>}
            </div>

            {/* 2b. Tower / Block */}
            <div className="form-group">
              <label className="form-label required">2. Tower / Block</label>
              <select
                aria-label="Tower or Block"
                className="form-control"
                value={activeTowerCode}
                onChange={handleTowerChange}
                disabled={!activePropertyId || towerOptions.length === 0}
              >
                <option value="">
                  {!activePropertyId
                    ? '-- Select Apartment First --'
                    : towerOptions.length === 0
                      ? 'Loading Towers...'
                      : `-- Select Tower (${towerOptions.length} blocks) --`}
                </option>
                {towerOptions.map((tow) => {
                  const key = tow.code || tow.id || tow.name;
                  return (
                    <option key={key} value={key}>
                      {tow.name} ({tow.floorsCount} Floors • {tow.flatsCount} Flats)
                    </option>
                  );
                })}
              </select>
              {errors.tower && <div className="form-error">{errors.tower}</div>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
            {/* 2c. Floor Selector */}
            <div className="form-group">
              <label className="form-label required">3. Floor Level</label>
              <select
                aria-label="Floor Level"
                className="form-control"
                value={selectedFloor}
                onChange={handleFloorChange}
                disabled={!selectedTowerObj || isCustomFlat}
              >
                <option value="All">All Floors (1 - {maxFloors})</option>
                {Array.from({ length: maxFloors }, (_, i) => i + 1).map((fl) => (
                  <option key={fl} value={fl.toString()}>Floor {fl}</option>
                ))}
              </select>
            </div>

            {/* 2d. Flat / Unit Number */}
            <div className="form-group">
              <label className="form-label required">4. Flat / Unit Number</label>
              {!isCustomFlat ? (
                <>
                  <select
                    aria-label="Flat or Unit Number"
                    className="form-control"
                    value={formData.flatNumber}
                    onChange={handleFlatSelect}
                    disabled={!selectedTowerObj}
                  >
                    <option value="">
                      {selectedTowerObj
                        ? `-- Select Flat Number (${filteredFlats.length} units) --`
                        : '-- Select Tower First --'}
                    </option>
                    {selectedFloor === 'All' ? (
                      Array.from({ length: maxFloors }, (_, i) => i + 1).map((fl) => {
                        const floorFlats = availableFlats.filter((f) => f.floor === fl);
                        if (floorFlats.length === 0) return null;
                        return (
                          <optgroup key={fl} label={`Floor ${fl} (${floorFlats.length} flats)`}>
                            {floorFlats.map((f) => {
                              const resident = findFlatResident(f.flat);
                              let label = f.flat;
                              if (resident) {
                                label += ` • [Occupied: ${resident.name} (${resident.type})]`;
                              } else {
                                label += ' • [Vacant / Available]';
                              }
                              return (
                                <option key={f.flat} value={f.flat}>
                                  {label}
                                </option>
                              );
                            })}
                          </optgroup>
                        );
                      })
                    ) : (
                      filteredFlats.map((f) => {
                        const resident = findFlatResident(f.flat);
                        let label = f.flat;
                        if (resident) {
                          label += ` • [Occupied: ${resident.name} (${resident.type})]`;
                        } else {
                          label += ' • [Vacant / Available]';
                        }
                        return (
                          <option key={f.flat} value={f.flat}>
                            {label}
                          </option>
                        );
                      })
                    )}
                    <option value="__custom__">✏️ Other / Custom Unit Number...</option>
                  </select>
                  {errors.flatNumber && <div className="form-error">{errors.flatNumber}</div>}
                </>
              ) : (
                <div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="e.g. GT1-PH-01 or Villa-02"
                      className="form-control"
                      value={formData.flatNumber}
                      onChange={(e) => setFormData({ ...formData, flatNumber: e.target.value })}
                      autoFocus
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setIsCustomFlat(false);
                        setFormData((prev) => ({ ...prev, flatNumber: '' }));
                      }}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      Back to Dropdown
                    </button>
                  </div>
                  {errors.flatNumber && <div className="form-error">{errors.flatNumber}</div>}
                  <span className="form-help">Type custom unit or return to flat dropdown</span>
                </div>
              )}
            </div>
          </div>

          {/* Conditional Owner Details for Tenants */}
          {formData.residentType === 'Tenant' && (
            <div className="form-group" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px dashed var(--electric-blue)' }}>
              <label className="form-label required">Registered Landlord / Owner Name</label>
              <input
                type="text"
                placeholder="Full name of the flat owner as per title deed"
                className="form-control"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              />
              {errors.ownerName && <div className="form-error">{errors.ownerName}</div>}
              <span className="form-help">The RWA office will cross-verify with owner contact details on file.</span>
            </div>
          )}

          {/* Step 3: Applicant Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label required">Applicant Full Name</label>
              <input
                type="text"
                placeholder="Enter full legal name"
                className="form-control"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
              {errors.fullName && <div className="form-error">{errors.fullName}</div>}
            </div>

            <div className="form-group">
              <label className="form-label required">Email Address</label>
              <input
                type="email"
                placeholder="e.g. resident@example.com"
                className="form-control"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">Mobile Phone (+91)</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit mobile number"
              className="form-control"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: sanitizePhone10(e.target.value) })}
            />
            {errors.phone && <div className="form-error">{errors.phone}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Additional Remarks / Vehicle Details</label>
            <textarea
              rows={2}
              className="form-control"
              placeholder="e.g. Moving in next week, 1 four-wheeler (KA-01-XX-0000)..."
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setActiveTab('residents')}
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
              <UserPlus size={16} /> {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
