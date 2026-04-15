import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/movieService';

const AVATAR_COLORS = ['#e50914','#e87c1e','#f5c518','#46d369','#0080ff','#b44be1','#ff69b4','#00c8c8'];
const TABS = ['Profile', 'Security', 'Sessions'];

export default function Settings({ onClose }) {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('Profile');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative z-10 w-full max-w-lg glass rounded-2xl shadow-2xl overflow-hidden animate-scaleIn"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-white font-bold text-lg">Account Settings</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                tab === t ? 'text-white border-b-2 border-netflix-red' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
          {tab === 'Profile'  && <ProfileTab user={user} updateUser={updateUser} />}
          {tab === 'Security' && <SecurityTab user={user} />}
          {tab === 'Sessions' && <SessionsTab />}
        </div>
      </div>
    </div>
  );
}

/* ── Profile Tab ─────────────────────────────────────────── */
function ProfileTab({ user, updateUser }) {
  const [form, setForm] = useState({ username: '', phone: '', avatar_color: '#e50914' });
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (user) setForm({ username: user.username || '', phone: user.phone || '', avatar_color: user.avatar_color || '#e50914' });
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setStatus(null);
    try {
      const { data } = await authService.uploadAvatar(file);
      updateUser(data);
      setStatus({ type: 'success', msg: 'Photo updated!' });
    } catch {
      setStatus({ type: 'error', msg: 'Failed to upload photo' });
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setStatus(null);
    try {
      const { data } = await authService.updateProfile(form);
      updateUser(data);
      setStatus({ type: 'success', msg: 'Profile updated!' });
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.error || 'Failed to update' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      {/* Avatar preview */}
      <div className="flex items-center gap-4">
        <div className="relative group">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url} alt="avatar"
              className="w-16 h-16 rounded-xl object-cover ring-2 ring-white/20"
            />
          ) : (
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center text-white font-black text-2xl ring-2 ring-white/20"
              style={{ background: form.avatar_color }}
            >
              {form.username?.slice(0, 2).toUpperCase() || 'U'}
            </div>
          )}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute inset-0 rounded-xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium"
          >
            {uploading ? '...' : '📷'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
        </div>
        <div>
          <p className="text-white text-sm font-medium mb-2">Avatar Color</p>
          <div className="flex gap-2 flex-wrap">
            {AVATAR_COLORS.map(c => (
              <button
                key={c} type="button"
                onClick={() => setForm(f => ({ ...f, avatar_color: c }))}
                className={`w-6 h-6 rounded-full transition-transform hover:scale-110 ${form.avatar_color === c ? 'ring-2 ring-white scale-110' : ''}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
      </div>

      <Field label="Username" value={form.username} onChange={v => setForm(f => ({ ...f, username: v }))} required />
      <Field label="Email" value={user?.email || ''} disabled hint="Email cannot be changed" />
      <Field label="Phone Number" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder="+91 XXXXX XXXXX" type="tel" />

      <div className="text-xs text-gray-500">
        Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}
      </div>

      {status && (
        <p className={`text-sm px-3 py-2 rounded-lg ${status.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {status.msg}
        </p>
      )}

      <button
        type="submit" disabled={saving}
        className="w-full bg-netflix-red text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

/* ── Security Tab ────────────────────────────────────────── */
function SecurityTab({ user }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState({ cur: false, new: false, con: false });

  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return setStatus({ type: 'error', msg: 'Passwords do not match' });
    setSaving(true); setStatus(null);
    try {
      await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setStatus({ type: 'success', msg: 'Password changed successfully!' });
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setStatus({ type: 'error', msg: err.response?.data?.error || 'Failed to change password' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="glass rounded-xl p-4 space-y-1">
        <p className="text-gray-400 text-xs">Logged in as</p>
        <p className="text-white font-medium">{user?.email}</p>
      </div>

      <PasswordField label="Current Password" value={form.currentPassword} onChange={v => setForm(f => ({ ...f, currentPassword: v }))} show={showPw.cur} onToggle={() => setShowPw(s => ({ ...s, cur: !s.cur }))} />
      <PasswordField label="New Password" value={form.newPassword} onChange={v => setForm(f => ({ ...f, newPassword: v }))} show={showPw.new} onToggle={() => setShowPw(s => ({ ...s, new: !s.new }))} hint="Minimum 6 characters" />
      <PasswordField label="Confirm New Password" value={form.confirm} onChange={v => setForm(f => ({ ...f, confirm: v }))} show={showPw.con} onToggle={() => setShowPw(s => ({ ...s, con: !s.con }))} />

      {status && (
        <p className={`text-sm px-3 py-2 rounded-lg ${status.type === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          {status.msg}
        </p>
      )}

      <button
        type="submit" disabled={saving}
        className="w-full bg-netflix-red text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
      >
        {saving ? 'Updating...' : 'Change Password'}
      </button>
    </form>
  );
}

/* ── Sessions Tab ────────────────────────────────────────── */
function SessionsTab() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authService.getSessions()
      .then(r => setSessions(r.data))
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, []);

  const parseDevice = (ua = '') => {
    if (!ua || ua === 'Unknown') return { icon: '🖥️', label: 'Unknown Device' };
    if (/mobile|android|iphone/i.test(ua)) return { icon: '📱', label: 'Mobile' };
    if (/tablet|ipad/i.test(ua)) return { icon: '📱', label: 'Tablet' };
    return { icon: '🖥️', label: 'Desktop' };
  };

  const parseBrowser = (ua = '') => {
    if (/edg/i.test(ua)) return 'Edge';
    if (/chrome/i.test(ua)) return 'Chrome';
    if (/firefox/i.test(ua)) return 'Firefox';
    if (/safari/i.test(ua)) return 'Safari';
    return 'Browser';
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl p-4 flex items-center gap-3 border border-green-500/30">
        <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
        <div>
          <p className="text-white text-sm font-medium">Current Session</p>
          <p className="text-gray-400 text-xs">This device — Active now</p>
        </div>
      </div>

      <p className="text-gray-400 text-xs uppercase tracking-wider font-medium">Login History</p>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-14 skeleton rounded-xl" />)}
        </div>
      ) : sessions.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-6">No login history found</p>
      ) : (
        <div className="space-y-2">
          {sessions.map((s, i) => {
            const { icon, label } = parseDevice(s.user_agent);
            const browser = parseBrowser(s.user_agent);
            return (
              <div key={i} className="glass rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl flex-shrink-0">{icon}</span>
                  <div className="min-w-0">
                    <p className="text-gray-200 text-sm font-medium">{label} · {browser}</p>
                    <p className="text-gray-500 text-xs truncate">IP: {s.ip || 'Unknown'}</p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-gray-400 text-xs">
                    {new Date(s.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="text-gray-600 text-xs">
                    {new Date(s.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Reusable field components ───────────────────────────── */
function Field({ label, value, onChange, disabled, hint, placeholder, type = 'text', required }) {
  return (
    <div>
      <label className="text-gray-400 text-xs font-medium block mb-1.5">{label}</label>
      <input
        type={type} value={value} required={required} disabled={disabled}
        placeholder={placeholder || label}
        onChange={e => onChange?.(e.target.value)}
        className="w-full bg-white/10 border border-white/15 text-white placeholder-gray-600 px-4 py-3 rounded-xl outline-none focus:border-netflix-red transition-colors text-sm disabled:opacity-40 disabled:cursor-not-allowed"
      />
      {hint && <p className="text-gray-600 text-xs mt-1">{hint}</p>}
    </div>
  );
}

function PasswordField({ label, value, onChange, show, onToggle, hint }) {
  return (
    <div>
      <label className="text-gray-400 text-xs font-medium block mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'} value={value} required
          placeholder="••••••••"
          onChange={e => onChange(e.target.value)}
          className="w-full bg-white/10 border border-white/15 text-white placeholder-gray-600 px-4 py-3 pr-11 rounded-xl outline-none focus:border-netflix-red transition-colors text-sm"
        />
        <button type="button" onClick={onToggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors">
          {show
            ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
            : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          }
        </button>
      </div>
      {hint && <p className="text-gray-600 text-xs mt-1">{hint}</p>}
    </div>
  );
}
