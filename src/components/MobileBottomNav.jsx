import React from 'react';
import { useRwa } from '../context/RwaContext';
import {
  LayoutDashboard,
  Home,
  AlertTriangle,
  UserCheck,
  ShieldCheck,
  Users,
  Megaphone
} from 'lucide-react';

export default function MobileBottomNav() {
  const { activeTab, setActiveTab } = useRwa();

  const items = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'residence', label: 'Residence', icon: Home },
    { id: 'complaints', label: 'Complaints', icon: AlertTriangle },
    { id: 'approvals', label: 'Approvals', icon: UserCheck },
    { id: 'agency', label: 'Agencies', icon: ShieldCheck },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'announcements', label: 'Notices', icon: Megaphone }
  ];

  return (
    <nav
      className="mobile-bottom-nav"
      style={{
        display: 'none',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        background: 'linear-gradient(180deg, rgba(14, 28, 62, 0.92) 0%, rgba(8, 17, 40, 0.98) 100%)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.14)',
        padding: '6px 8px',
        justifyContent: 'space-around',
        alignItems: 'center',
        overflowX: 'auto'
      }}
    >
      {items.map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
              padding: '6px 8px',
              borderRadius: '10px',
              border: 'none',
              background: isActive ? 'rgba(59, 130, 246, 0.35)' : 'transparent',
              color: isActive ? '#FFFFFF' : '#94A3B8',
              fontSize: '0.625rem',
              fontWeight: isActive ? 700 : 500,
              cursor: 'pointer',
              minWidth: '48px'
            }}
          >
            <Icon size={17} strokeWidth={1.75} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
