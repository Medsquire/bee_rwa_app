import React, { useState } from 'react';
import { useRwa } from '../context/RwaContext';
import { ApartmentBadge, StatusPill, Modal } from '../components/CommonUI';
import { formatDateTime12h, formatTimeRange12h } from '../utils/dateFormat';
import {
  CheckCircle2,
  Search,
  Check,
  X,
  Eye,
  Calendar,
  Clock,
  MapPin,
  User
} from 'lucide-react';

const getNormalizedEventStatus = (rawStatus) => {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (s === 'approved' || s === 'confirmed') return 'Approved';
  if (s === 'rejected' || s === 'cancelled') return 'Rejected';
  return 'Pending';
};

export const RegistrationApprovals = () => {
  const {
    bookings = [],
    updateBooking,
    selectedApartment
  } = useRwa();

  const [activeFilter, setActiveFilter] = useState('Pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [rejectModalEvent, setRejectModalEvent] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const safeBookings = Array.isArray(bookings) ? bookings : [];

  const apartmentBookings = safeBookings.filter((bk) => {
    if (!selectedApartment || selectedApartment === 'All') return true;
    const propName = String(bk.propertyName || bk.apartment || '').toLowerCase();
    const selName = String(selectedApartment).toLowerCase();
    return (
      !propName ||
      propName === selName ||
      (selName.includes('golden') && (propName.includes('golden') || propName.includes('tower')))
    );
  });

  const pendingCount = apartmentBookings.filter((b) => getNormalizedEventStatus(b.status) === 'Pending').length;
  const approvedCount = apartmentBookings.filter((b) => getNormalizedEventStatus(b.status) === 'Approved').length;
  const rejectedCount = apartmentBookings.filter((b) => getNormalizedEventStatus(b.status) === 'Rejected').length;

  const filteredEvents = apartmentBookings.filter((bk) => {
    const normStatus = getNormalizedEventStatus(bk.status);
    const matchesFilter = activeFilter === 'All' || normStatus === activeFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(bk.purpose || '').toLowerCase().includes(q) ||
      String(bk.eventName || '').toLowerCase().includes(q) ||
      String(bk.amenityName || bk.facilityName || '').toLowerCase().includes(q) ||
      String(bk.amenityCategory || '').toLowerCase().includes(q) ||
      String(bk.residentName || bk.bookedBy || '').toLowerCase().includes(q) ||
      String(bk.flatNumber || '').toLowerCase().includes(q) ||
      String(bk.propertyName || '').toLowerCase().includes(q) ||
      String(bk.id || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const handleApproveEvent = async (ev) => {
    if (!ev || !updateBooking || isUpdating) return;
    setIsUpdating(true);
    try {
      await updateBooking(ev.id, { status: 'Approved' });
      setSelectedEvent(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRejectEvent = async () => {
    if (!rejectModalEvent || !updateBooking || isUpdating) return;
    setIsUpdating(true);
    try {
      await updateBooking(rejectModalEvent.id, {
        status: 'Rejected',
        rejectionReason: rejectionReason.trim() || undefined
      });
      setRejectModalEvent(null);
      setSelectedEvent(null);
      setRejectionReason('');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Event Approvals</h1>
        </div>

        {/* Status Counters */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveFilter('Pending')}
            className={`btn btn-sm ${activeFilter === 'Pending' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setActiveFilter('Approved')}
            className={`btn btn-sm ${activeFilter === 'Approved' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Approved ({approvedCount})
          </button>
          <button
            onClick={() => setActiveFilter('Rejected')}
            className={`btn btn-sm ${activeFilter === 'Rejected' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Rejected ({rejectedCount})
          </button>
          <button
            onClick={() => setActiveFilter('All')}
            className={`btn btn-sm ${activeFilter === 'All' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All ({apartmentBookings.length})
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="glass-card">
        {/* Search Bar */}
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ position: 'relative', width: '320px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search event, resident, location, flat..."
              className="form-control"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            Showing <strong>{filteredEvents.length}</strong> event request(s)
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-secondary)' }}>
            <CheckCircle2 size={42} style={{ color: 'var(--success)', margin: '0 auto 12px' }} />
            <h4 style={{ fontSize: '1.125rem', fontWeight: 700 }}>No Event Requests Found</h4>
            <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>
              There are no community event approval requests matching &quot;{activeFilter}&quot;.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Event Name &amp; Purpose</th>
                  <th>Resident Details</th>
                  <th>Location</th>
                  <th>Event Date &amp; Time</th>
                  <th>Status</th>
                  <th>RWA Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => {
                  const normStatus = getNormalizedEventStatus(ev.status);
                  const eventTitle = ev.eventName || ev.purpose || ev.amenityCategory || 'Community Event';
                  const locationName = ev.amenityName || ev.facilityName || 'Common Area';
                  const residentName = ev.residentName || ev.bookedBy || 'Resident';

                  return (
                    <tr
                      key={ev.id}
                      onClick={() => setSelectedEvent(ev)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ fontWeight: 700, color: 'var(--electric-blue)', whiteSpace: 'nowrap' }}>
                        EVT-{ev.id}
                      </td>
                      <td style={{ maxWidth: '240px' }}>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {eventTitle}
                        </div>
                        {ev.purpose && ev.eventName && ev.purpose !== ev.eventName && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {ev.purpose}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{residentName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {ev.flatNumber ? `Flat ${ev.flatNumber}` : ''}
                          {ev.flatNumber && ev.residentPhone ? ' • ' : ''}
                          {ev.residentPhone || ''}
                        </div>
                        {ev.propertyName && <ApartmentBadge apartment={ev.propertyName} />}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{locationName}</div>
                        {ev.amenityCategory && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {ev.amenityCategory}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{formatDateTime12h(ev.bookingDate || ev.date)}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {formatTimeRange12h(ev.timeSlot)}
                        </div>
                      </td>
                      <td>
                        <StatusPill status={normStatus === 'Pending' ? 'Pending' : normStatus} />
                      </td>
                      <td>
                        {normStatus === 'Pending' ? (
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              style={{ padding: '4px 10px' }}
                              disabled={isUpdating}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproveEvent(ev);
                              }}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              style={{ padding: '4px 10px' }}
                              disabled={isUpdating}
                              onClick={(e) => {
                                e.stopPropagation();
                                setRejectModalEvent(ev);
                              }}
                            >
                              <X size={14} /> Reject
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 8px' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(ev);
                            }}
                          >
                            <Eye size={14} /> Details
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Event Details & Approval Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title="Event Approval Request"
        subtitle={selectedEvent ? `Request ID: EVT-${selectedEvent.id}` : ''}
      >
        {selectedEvent && (() => {
          const normStatus = getNormalizedEventStatus(selectedEvent.status);
          const eventTitle = selectedEvent.eventName || selectedEvent.purpose || selectedEvent.amenityCategory || 'Community Event';
          const locationName = selectedEvent.amenityName || selectedEvent.facilityName || 'Common Area';
          const residentName = selectedEvent.residentName || selectedEvent.bookedBy || 'Resident';

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {eventTitle}
                </div>
                <StatusPill status={normStatus === 'Pending' ? 'Pending' : normStatus} />
              </div>

              <div style={{ backgroundColor: 'var(--bg-hover)', padding: '16px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} /> Resident:
                  </span>
                  <strong style={{ textAlign: 'right' }}>
                    {residentName}
                    {selectedEvent.flatNumber ? ` • Flat ${selectedEvent.flatNumber}` : ''}
                    {selectedEvent.propertyName ? ` (${selectedEvent.propertyName})` : ''}
                  </strong>
                </div>
                {selectedEvent.residentPhone && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Contact Phone:</span>
                    <span>{selectedEvent.residentPhone}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} /> Location:
                  </span>
                  <strong style={{ textAlign: 'right' }}>
                    {locationName}
                    {selectedEvent.amenityCategory ? ` (${selectedEvent.amenityCategory})` : ''}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} /> Event Date:
                  </span>
                  <strong>{formatDateTime12h(selectedEvent.bookingDate || selectedEvent.date)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                  <span style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Clock size={14} /> Time:
                  </span>
                  <strong>{formatTimeRange12h(selectedEvent.timeSlot)}</strong>
                </div>
                {selectedEvent.createdAt && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Submitted On:</span>
                    <span>{formatDateTime12h(selectedEvent.createdAt)}</span>
                  </div>
                )}
              </div>

              <div style={{ border: '1px solid var(--border-color)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                <h5 style={{ fontSize: '0.8125rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                  Event Purpose
                </h5>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {selectedEvent.purpose || 'No purpose description provided.'}
                </div>
              </div>

              {normStatus === 'Pending' ? (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn btn-success"
                    style={{ flex: 1 }}
                    disabled={isUpdating}
                    onClick={() => handleApproveEvent(selectedEvent)}
                  >
                    <Check size={15} /> Approve Event
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ flex: 1 }}
                    disabled={isUpdating}
                    onClick={() => setRejectModalEvent(selectedEvent)}
                  >
                    <X size={15} /> Reject
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedEvent(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedEvent(null)}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* Reject Event Modal */}
      <Modal
        isOpen={!!rejectModalEvent}
        onClose={() => setRejectModalEvent(null)}
        title="Reject Event Request"
        subtitle={rejectModalEvent ? `${rejectModalEvent.amenityName || 'Event'} • ${rejectModalEvent.residentName || 'Resident'}` : ''}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            Confirm rejection of this community event request.
          </p>
          <div className="form-group">
            <label className="form-label required">Reason for Rejection</label>
            <textarea
              rows={3}
              className="form-control"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Slot reserved for society maintenance, time conflict with another community event..."
            />
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-danger"
              style={{ flex: 1 }}
              disabled={isUpdating}
              onClick={handleRejectEvent}
            >
              Confirm Rejection
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRejectModalEvent(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
