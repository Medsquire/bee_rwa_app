import React, { useState } from 'react';
import { useRwa } from '../context/RwaContext';
import { ApartmentBadge } from '../components/CommonUI';
import rwaApi from '../services/rwaApi';
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Car, 
  ShieldCheck, 
  Key, 
  Lock,
  Eye,
  EyeOff,
  Calendar, 
  Clock, 
  CheckCircle2,
  FileText
} from 'lucide-react';

export const UserProfile = () => {
  const { currentUser, showToast } = useRwa();
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState(null);
  const [isUpdatingPwd, setIsUpdatingPwd] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdFeedback(null);
    if (!pwdForm.currentPassword) {
      setPwdFeedback({ type: 'error', text: 'Current password is required.' });
      return;
    }
    if (!pwdForm.newPassword || pwdForm.newPassword.length < 6) {
      setPwdFeedback({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdFeedback({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    setIsUpdatingPwd(true);
    try {
      await rwaApi.changePassword(pwdForm);
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwdFeedback({ type: 'success', text: 'Password changed successfully.' });
      if (showToast) showToast('Password updated successfully.');
    } catch (err) {
      const msg = err?.message || 'Failed to update password.';
      setPwdFeedback({ type: 'error', text: msg });
      if (showToast) showToast(msg, 'error');
    } finally {
      setIsUpdatingPwd(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>User Profile & Association Membership</h1>
        
      </div>

      {/* Profile Overview Card */}
      <div className="glass-card" style={{ borderTop: '4px solid var(--electric-blue)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            background: 'var(--grad-royal)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            fontWeight: 800,
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)'
          }}>
            {currentUser?.avatar || (currentUser?.name || 'RM').slice(0, 2).toUpperCase()}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{currentUser?.name || 'RWA Member'}</h2>
              <span className="badge badge-indigo">{currentUser?.roleTitle || currentUser?.role || 'RWA Committee'}</span>
              <span className="badge badge-success">Active Member</span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Member ID: RWA-2026-M{(currentUser?.flatNumber || currentUser?.id || '001').toString().replace('-', '')}
            </p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid-cols-2" style={{ gap: '16px', marginBottom: '24px' }}>
          <div style={{ backgroundColor: 'var(--bg-hover)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '12px', color: 'var(--text-primary)' }}>
              Residence & Property Allotment
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8125rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Apartment Complex:</span>
                <strong>{currentUser?.apartment || currentUser?.apartmentName || 'Community'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Flat / Unit No:</span>
                <strong style={{ color: 'var(--electric-blue)' }}>{currentUser?.flatNumber || 'Committee Office'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Resident Status:</span>
                <strong>{currentUser?.residentType || 'Committee Member'}</strong>
              </div>
              {currentUser?.flatSize && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Carpet Area:</span>
                  <strong>{currentUser.flatSize}</strong>
                </div>
              )}
              {currentUser?.landlordName && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Flat Owner / Landlord:</span>
                  <strong>{currentUser.landlordName}</strong>
                </div>
              )}
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--bg-hover)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '12px', color: 'var(--text-primary)' }}>
              Contact & Parking Allocations
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8125rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Registered Email:</span>
                <strong>{currentUser?.email || '-'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Phone Number:</span>
                <strong>{currentUser?.phone || '-'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Parking Bay Allotted:</span>
                <strong>{currentUser?.parkingSlot || 'Basement Bay 14'}</strong>
              </div>
              {currentUser?.term && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Committee Tenure:</span>
                  <strong>{currentUser.term}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Assigned Permissions */}
        <div>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '10px' }}>
            System Permissions & Feature Access
          </h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {(currentUser?.permissions || ['manage_complaints', 'view_reports', 'view_directory']).map((p, idx) => (
              <span key={idx} className="badge badge-cyan" style={{ padding: '6px 12px' }}>
                <ShieldCheck size={12} /> {String(p).replace('_', ' ').toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Change Password Card */}
      <div className="glass-card" style={{ borderTop: '4px solid var(--primary-blue, #2563EB)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lock size={18} style={{ color: 'var(--electric-blue)' }} />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0 }}>Change Password</h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowPwd((prev) => !prev)}
          >
            {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{showPwd ? 'Hide Passwords' : 'Show Passwords'}</span>
          </button>
        </div>

        <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {pwdFeedback && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                backgroundColor: pwdFeedback.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.12)',
                color: pwdFeedback.type === 'error' ? '#DC2626' : '#059669'
              }}
            >
              {pwdFeedback.text}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Current Password</label>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter current password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">New Password</label>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                placeholder="Min 6 characters"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Confirm New Password</label>
              <input
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                placeholder="Re-enter new password"
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={isUpdatingPwd}>
              <Key size={15} />
              <span>{isUpdatingPwd ? 'Updating...' : 'Update Password'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
