import { useState } from 'react';
import { authService } from '../services/movieService';

const GENRES = [
  {
    name: 'Action',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    name: 'Comedy',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <circle cx="12" cy="12" r="10"/>
        <path d="M8 14s1.5 2 4 2 4-2 4-2" strokeLinecap="round"/>
        <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'Drama',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <path d="M2 6c3-2 6-2 9 0s6 2 9 0v13c-3 2-6 2-9 0s-6-2-9 0V6z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 6v13" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'Sci-Fi',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <ellipse cx="12" cy="12" rx="10" ry="4"/>
        <circle cx="12" cy="12" r="2"/>
        <path d="M12 2v4M12 18v4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'Thriller',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 8v4M12 16h.01" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'Horror',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <path d="M12 2a7 7 0 0 0-7 7c0 2.5 1 4.5 2.5 6L6 22h12l-1.5-7C18 13.5 19 11.5 19 9a7 7 0 0 0-7-7z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 12h.01M15 12h.01" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    name: 'Romance',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    name: 'Animation',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <polygon points="5 3 19 12 5 21 5 3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    name: 'Documentary',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-6 h-6">
        <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
        <line x1="7" y1="2" x2="7" y2="22"/>
        <line x1="17" y1="2" x2="17" y2="22"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <line x1="2" y1="7" x2="7" y2="7"/>
        <line x1="2" y1="17" x2="7" y2="17"/>
        <line x1="17" y1="17" x2="22" y2="17"/>
        <line x1="17" y1="7" x2="22" y2="7"/>
      </svg>
    ),
  },
];

export default function PreferenceQuiz({ onDone, onSkip }) {
  const [selected, setSelected] = useState([]);
  const [saving, setSaving]     = useState(false);
  const [visible, setVisible]   = useState(true);

  const toggle = (name) =>
    setSelected(prev =>
      prev.includes(name) ? prev.filter(g => g !== name) : [...prev, name]
    );

  const handleSave = async () => {
    setSaving(true);
    try {
      await authService.updatePreferences(selected);
      setVisible(false);
      setTimeout(() => onDone(selected), 300);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: 'rgba(0,0,0,0.88)',
        backdropFilter: 'blur(10px)',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6 sm:p-8 text-white"
        style={{
          background: 'linear-gradient(160deg, #1c1c2e 0%, #12121f 100%)',
          border: '1px solid rgba(229,9,20,0.25)',
          boxShadow: '0 0 80px rgba(229,9,20,0.12), 0 30px 60px rgba(0,0,0,0.5)',
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
          transition: 'transform 0.3s ease',
        }}
      >
        {/* Header */}
        <div className="text-center mb-7">
          <div
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #e50914, #8b0000)' }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-6 h-6">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
              <line x1="7" y1="2" x2="7" y2="22"/>
              <line x1="17" y1="2" x2="17" y2="22"/>
              <line x1="2" y1="12" x2="22" y2="12"/>
              <line x1="2" y1="7" x2="7" y2="7"/>
              <line x1="2" y1="17" x2="7" y2="17"/>
              <line x1="17" y1="17" x2="22" y2="17"/>
              <line x1="17" y1="7" x2="22" y2="7"/>
            </svg>
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-1">Curate Your Experience</h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Select genres you enjoy — we'll personalise your recommendations
          </p>
        </div>

        {/* Genre Grid */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          {GENRES.map(({ name, icon }, i) => {
            const active = selected.includes(name);
            return (
              <button
                key={name}
                onClick={() => toggle(name)}
                className="relative flex flex-col items-center gap-2 py-4 px-2 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  animationDelay: `${i * 50}ms`,
                  background: active
                    ? 'linear-gradient(135deg, #e50914 0%, #9b0a14 100%)'
                    : 'rgba(255,255,255,0.04)',
                  border: active
                    ? '1px solid rgba(229,9,20,0.7)'
                    : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: active
                    ? '0 4px 24px rgba(229,9,20,0.35), inset 0 1px 0 rgba(255,255,255,0.1)'
                    : 'none',
                  color: active ? '#fff' : '#6b7280',
                }}
              >
                <span style={{ color: active ? '#fff' : '#9ca3af' }}>{icon}</span>
                <span style={{ letterSpacing: '0.05em' }}>{name}</span>
                {active && (
                  <span
                    className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.2)' }}
                  >
                    <svg viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" className="w-2.5 h-2.5">
                      <polyline points="2 6 5 9 10 3"/>
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Counter */}
        <p className="text-center text-xs mb-5" style={{ color: selected.length > 0 ? '#e50914' : '#4b5563' }}>
          {selected.length === 0
            ? 'Select at least 1 genre to continue'
            : `${selected.length} genre${selected.length > 1 ? 's' : ''} selected`}
        </p>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-all duration-200"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            Skip for now
          </button>
          <button
            onClick={handleSave}
            disabled={selected.length === 0 || saving}
            className="py-3 px-6 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            style={{
              flex: 2,
              background: selected.length > 0
                ? 'linear-gradient(135deg, #e50914 0%, #9b0a14 100%)'
                : 'rgba(229,9,20,0.2)',
              boxShadow: selected.length > 0
                ? '0 4px 24px rgba(229,9,20,0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
                : 'none',
            }}
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                Get My Recommendations
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="12 5 19 12 12 19"/>
                </svg>
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
