import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Building2,
  Layers,
  Droplets,
  Sparkles,
  Wrench,
  Zap,
  Trees,
  Dumbbell,
  X,
  ChevronDown
} from 'lucide-react';

export const getCategoryVisual = (category = '') => {
  const lc = String(category || '').toLowerCase();
  if (lc.includes('clean') || lc.includes('garden') || lc.includes('housekeep') || lc.includes('plant') || lc.includes('landscap')) {
    return { icon: Sparkles, color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' };
  }
  if (lc.includes('plumb') || lc.includes('water') || lc.includes('stp') || lc.includes('wtp') || lc.includes('pool')) {
    return { icon: Droplets, color: '#06B6D4', bg: 'rgba(6, 182, 212, 0.12)' };
  }
  if (lc.includes('secur') || lc.includes('fire') || lc.includes('access') || lc.includes('cctv')) {
    return { icon: ShieldCheck, color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.12)' };
  }
  if (lc.includes('elect') || lc.includes('hvac') || lc.includes('generator') || lc.includes('dg') || lc.includes('light')) {
    return { icon: Zap, color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)' };
  }
  if (lc.includes('lift') || lc.includes('elevator') || lc.includes('facility') || lc.includes('civil') || lc.includes('paint')) {
    return { icon: Building2, color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.12)' };
  }
  if (lc.includes('gym') || lc.includes('club')) {
    return { icon: Dumbbell, color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.12)' };
  }
  if (lc.includes('park')) {
    return { icon: Trees, color: '#10B981', bg: 'rgba(16, 185, 129, 0.12)' };
  }
  return { icon: Wrench, color: '#2563EB', bg: 'rgba(37, 99, 235, 0.12)' };
};

const STOP_WORDS = new Set([
  'and', 'or', 'the', 'for', 'of', 'in', 'to', 'with',
  'service', 'services', 'system', 'systems', 'maintenance',
  'management', 'work', 'works', 'repair', 'repairs',
  'issue', 'issues', 'common', 'area', 'equipment',
  'protection', 'conditioning', 'real', 'estate'
]);

const extractSignificantTokens = (label = '') =>
  String(label || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));

const tokensOverlap = (a, b) => {
  if (a === b) return true;
  if (a.length >= 4 && b.length >= 4) {
    return a.startsWith(b.slice(0, 5)) || b.startsWith(a.slice(0, 5));
  }
  return false;
};

/**
 * Check if an item's category matches any of the selected SQL Service Categories.
 * Handles exact case-insensitive matches as well as root-token overlap across SQL category schemas.
 */
export const doesCategoryMatchSelection = (itemCategory, selectedCategories = []) => {
  if (!Array.isArray(selectedCategories) || selectedCategories.length === 0) return true;
  const itemRaw = String(itemCategory || '').trim().toLowerCase();
  if (!itemRaw) return false;

  const itemTokens = extractSignificantTokens(itemRaw);

  return selectedCategories.some((sel) => {
    const selRaw = String(sel || '').trim().toLowerCase();
    if (!selRaw) return false;
    if (itemRaw === selRaw) return true;

    const selTokens = extractSignificantTokens(selRaw);
    return itemTokens.some((it) => selTokens.some((st) => tokensOverlap(it, st)));
  });
};

/**
 * Reusable multi-select Service Categories dropdown backed dynamically by SQL categories.
 */
export const ServiceCategoriesDropdown = ({
  categories = [],
  selectedCategories = [],
  onChange,
  height = '33px',
  minWidth = '215px'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [draftSelected, setDraftSelected] = useState(selectedCategories);
  const containerRef = useRef(null);

  useEffect(() => {
    setDraftSelected(selectedCategories);
  }, [selectedCategories]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const uniqueCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    (categories || []).forEach((raw) => {
      const name = String(raw || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push(name);
    });
    return list;
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return uniqueCategories;
    return uniqueCategories.filter((c) => c.toLowerCase().includes(q));
  }, [uniqueCategories, searchQuery]);

  const handleToggleDropdown = () => {
    if (!isOpen) {
      setDraftSelected(selectedCategories);
      setSearchQuery('');
    }
    setIsOpen((prev) => !prev);
  };

  const toggleDraftItem = (categoryName) => {
    setDraftSelected((prev) =>
      prev.some((c) => c.toLowerCase() === categoryName.toLowerCase())
        ? prev.filter((c) => c.toLowerCase() !== categoryName.toLowerCase())
        : [...prev, categoryName]
    );
  };

  const handleDone = () => {
    onChange(draftSelected);
    setIsOpen(false);
  };

  const handleClearApplied = (e) => {
    e.stopPropagation();
    setDraftSelected([]);
    onChange([]);
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={handleToggleDropdown}
        style={{
          height,
          padding: '0 12px',
          borderRadius: '8px',
          border: selectedCategories.length > 0 ? '1px solid #2563EB' : '1px solid var(--border-color)',
          backgroundColor: selectedCategories.length > 0 ? 'rgba(37, 99, 235, 0.08)' : 'var(--bg-input)',
          color: selectedCategories.length > 0 ? '#2563EB' : 'var(--text-primary)',
          fontSize: '0.78rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          minWidth,
          justifyContent: 'space-between',
          boxSizing: 'border-box'
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
          <Layers
            size={14}
            style={{
              color: selectedCategories.length > 0 ? '#2563EB' : 'var(--text-secondary)',
              flexShrink: 0
            }}
          />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '170px' }}>
            {selectedCategories.length === 0
              ? 'Service Categories'
              : selectedCategories.length === 1
                ? selectedCategories[0]
                : `Service Categories (${selectedCategories.length})`}
          </span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
          {selectedCategories.length > 0 && (
            <X
              size={13}
              onClick={handleClearApplied}
              style={{ color: '#2563EB', cursor: 'pointer' }}
            />
          )}
          <ChevronDown
            size={14}
            style={{
              color: 'var(--text-secondary)',
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.15s ease'
            }}
          />
        </span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            width: '320px',
            maxWidth: '90vw',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 60,
            overflow: 'hidden'
          }}
        >
          {/* Dropdown Search & Quick Actions */}
          <div style={{ padding: '10px', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: '9px', top: '9px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="form-control"
                placeholder="Search SQL categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '28px', height: '30px', fontSize: '0.76rem' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.71rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                Live SQL ({uniqueCategories.length})
              </span>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setDraftSelected(uniqueCategories)}
                  style={{ background: 'none', border: 'none', color: 'var(--electric-blue)', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '0.71rem' }}
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setDraftSelected([])}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: '0.71rem' }}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Checkbox List */}
          <div style={{ maxHeight: '250px', overflowY: 'auto', padding: '6px' }}>
            {filteredCategories.length === 0 ? (
              <div style={{ padding: '12px', textAlign: 'center', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                No matching SQL categories.
              </div>
            ) : (
              filteredCategories.map((cat) => {
                const checked = draftSelected.some((c) => c.toLowerCase() === cat.toLowerCase());
                const vis = getCategoryVisual(cat);
                const Icon = vis.icon;
                return (
                  <label
                    key={cat}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: checked ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                      fontSize: '0.78rem',
                      color: 'var(--text-primary)',
                      fontWeight: checked ? 600 : 500
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDraftItem(cat)}
                      style={{ width: '14px', height: '14px', accentColor: '#2563EB', cursor: 'pointer', flexShrink: 0 }}
                    />
                    <Icon size={13} style={{ color: vis.color, flexShrink: 0 }} />
                    <span style={{ flex: 1 }}>{cat}</span>
                  </label>
                );
              })
            )}
          </div>

          {/* Dropdown Footer */}
          <div
            style={{
              padding: '8px 10px',
              borderTop: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-hover)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.72rem'
            }}
          >
            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
              {draftSelected.length} selected
            </span>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleDone}
              style={{ padding: '3px 10px', fontSize: '0.72rem' }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
