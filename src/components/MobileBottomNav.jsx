import React from 'react';
import { useRwa } from '../context/RwaContext';
import {
  LayoutDashboard,
  Home,
  AlertTriangle,
  UserCheck,
  Menu
} from 'lucide-react';

export default function MobileBottomNav() {
  const { activeTab, setActiveTab, isMobileSidebarOpen, setIsMobileSidebarOpen } = useRwa();

  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'residence', label: 'Residence', icon: Home },
    { id: 'complaints', label: 'Services', icon: AlertTriangle },
    { id: 'approvals', label: 'Approvals', icon: UserCheck },
    { id: 'more', label: 'More', icon: Menu }
  ];

  const isTabMatch = (id) => {
    if (id === 'more') {
      return (
        isMobileSidebarOpen ||
        ['agency', 'agencies', 'users', 'userss', 'employee', 'employees', 'announcements', 'annouments', 'profile', 'settings'].includes(activeTab)
      );
    }
    if (activeTab === id) return true;
    if (id === 'residence' && activeTab === 'residents') return true;
    if (id === 'complaints' && activeTab === 'complaint') return true;
    if (id === 'approvals' && activeTab === 'approval') return true;
    return false;
  };

  return (
    <nav
      className="mobile-bottom-nav"
      aria-label="Mobile navigation"
      style={{
        display: 'none',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        background: 'linear-gradient(180deg, rgba(14, 28, 62, 0.94) 0%, rgba(8, 17, 40, 0.98) 100%)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.14)',
        padding: '6px 8px',
        justifyContent: 'space-around',
        alignItems: 'center'
      }}
    >
      {items.map(item => {
        const Icon = item.icon;
        const isActive = isTabMatch(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              if (item.id === 'more') {
                setIsMobileSidebarOpen((prev) => !prev);
              } else {
                setIsMobileSidebarOpen(false);
                setActiveTab(item.id);
              }
            }}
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
              fontSize: '0.6875rem',
              fontWeight: isActive ? 700 : 500,
              cursor: 'pointer',
              minWidth: '58px'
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
