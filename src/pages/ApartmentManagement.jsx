import React, { useState } from 'react';
import { useRwa } from '../context/RwaContext';
import {
  Building2,
  Layers,
  ShieldCheck,
  Phone,
  Trees,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  Wrench,
  ChevronRight
} from 'lucide-react';

export const ApartmentManagement = () => {
  const { apartments, selectedApartment, setSelectedApartment, userss, complaints, setActiveTab } = useRwa();

  const currentApt = apartments.find(a => a.name === selectedApartment) || apartments[0] || null;

  if (!currentApt) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
          Property & Common Asset Monitoring
        </h1>
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px 24px', color: 'var(--text-secondary)' }}>
          No properties loaded from database yet.
        </div>
      </div>
    );
  }

  const aptStaff = userss.filter(e => !e.complex || e.complex === currentApt.name || e.complex === 'All Complexes');
  const aptComplaints = complaints.filter(c => c.apartment === currentApt.name);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Title */}
      <div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
          Property & Common Asset Monitoring
        </h1>

      </div>

      {/* Leadership & Towers Banner */}
      <div style={{
        backgroundColor: 'var(--card-bg, #FFFFFF)',
        borderRadius: '12px',
        padding: '20px 24px',
        border: '1px solid var(--border-color, #E2E8F0)',
        borderLeft: '4px solid #F59E0B',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                {currentApt.name} — Infrastructure & Leadership
              </h2>
              {currentApt.name === 'Golden Apartment' && (
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                  color: '#F59E0B',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  padding: '3px 10px',
                  borderRadius: '12px'
                }}>
                  👑 President's Residence Complex
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {currentApt.address} • Security: {currentApt.securityContact}
            </div>
          </div>

          {currentApt.leadership?.president && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                backgroundColor: 'var(--bg-hover, #FFFBEB)',
                border: '1px solid var(--border-color, #FDE68A)',
                borderRadius: '8px'
              }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#F59E0B',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.75rem'
                }}>
                  SJ
                </div>
                <div>
                  <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#B45309' }}>PRESIDENT</div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {currentApt.leadership.president}
                    <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)', marginLeft: '6px' }}>
                      ({currentApt.leadership.presidentFlat || 'GT1-801'})
                    </span>
                  </div>
                </div>
              </div>

              {currentApt.leadership?.vicePresident && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  backgroundColor: 'var(--bg-hover, #EFF6FF)',
                  border: '1px solid var(--border-color, #BFDBFE)',
                  borderRadius: '8px'
                }}>
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.75rem'
                  }}>
                    KV
                  </div>
                  <div>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#1D4ED8' }}>VICE PRESIDENT</div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {currentApt.leadership.vicePresident}
                      <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)', marginLeft: '6px' }}>
                        ({currentApt.leadership.vicePresidentFlat || 'GT2-604'})
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3 Towers Breakdown Cards */}
        {currentApt.towers && currentApt.towers.length > 0 && (
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '0.04em', marginBottom: '10px' }}>
              TOWER BREAKDOWN ({currentApt.towers.length} TOWERS)
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '12px'
            }}>
              {currentApt.towers.map(tow => (
                <div
                  key={tow.id}
                  style={{
                    backgroundColor: 'var(--card-bg, #FFFFFF)',
                    borderRadius: '10px',
                    border: '1px solid var(--border-color, #E2E8F0)',
                    borderTop: `3px solid ${tow.color || '#2563EB'}`,
                    padding: '14px 16px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building2 size={16} style={{ color: tow.color || '#2563EB' }} />
                      <span style={{ fontWeight: 800, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                        {tow.name}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      backgroundColor: 'rgba(22, 163, 74, 0.15)',
                      color: '#22C55E',
                      border: '1px solid rgba(34, 197, 94, 0.3)',
                      padding: '2px 6px',
                      borderRadius: '6px'
                    }}>
                      ● Operational
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.75rem', marginTop: '10px' }}>
                    <div>
                      <span style={{ color: 'var(--text-secondary)' }}>Floors: </span>
                      <strong style={{ color: 'var(--text-primary)' }}>{tow.floors} Floors</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-secondary)' }}>Flats: </span>
                      <strong style={{ color: 'var(--text-primary)' }}>{tow.flats} Units</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-secondary)' }}>Elevators: </span>
                      <strong style={{ color: 'var(--text-primary)' }}>{tow.lifts || 2} Otis Lifts</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-secondary)' }}>Occupied: </span>
                      <strong style={{ color: '#16A34A' }}>{tow.occupied || tow.flats} Units</strong>
                    </div>
                  </div>

                  {tow.head && (
                    <div style={{
                      marginTop: '10px',
                      paddingTop: '8px',
                      borderTop: '1px solid var(--border-color, #E2E8F0)',
                      fontSize: '0.6875rem',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span>Leadership:</span>
                      <strong style={{ color: 'var(--text-primary)' }}>{tow.head}</strong>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>


      {/* Assigned Staff & Maintenance Personnel for this Complex */}
      <div style={{
        backgroundColor: 'var(--card-bg, #FFFFFF)',
        borderRadius: '12px',
        padding: '20px 24px',
        border: '1px solid var(--border-color, #E2E8F0)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Assigned Maintenance Team & Caretakers
            </h2>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              On-duty personnel stationed at {currentApt.name}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('agency')}
              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <ShieldCheck size={14} color="#2563EB" />
              <span>Assigned Agencies</span>
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('users')}
              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <span>All Staff Directory</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '12px'
        }}>
          {aptStaff.map(emp => (
            <div
              key={emp.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                borderRadius: '10px',
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.875rem',
                flexShrink: 0
              }}>
                {emp.avatar}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {emp.name}
                </div>
                <div style={{ fontSize: '0.6875rem', color: '#2563EB', fontWeight: 600 }}>
                  {emp.designation}
                </div>
                <div style={{ fontSize: '0.6875rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <Phone size={11} /> {emp.phone}
                </div>
              </div>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: emp.status === 'On Duty' ? '#10B981' : '#3B82F6',
                flexShrink: 0
              }} title={emp.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
