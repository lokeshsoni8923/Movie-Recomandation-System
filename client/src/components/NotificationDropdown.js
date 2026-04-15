import { useState, useEffect, useRef, useCallback } from 'react';
import { notificationService } from '../services/movieService';

const TYPE_ICON = {
  welcome:   '🎬',
  watchlist: '🔖',
  rating:    '⭐',
  default:   '🔔',
};

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr + 'Z')) / 1000);
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function NotificationDropdown() {
  const [open, setOpen]           = useState(false);
  const [notifications, setNotifs] = useState([]);
  const [unread, setUnread]       = useState(0);
  const [bellKey, setBellKey]     = useState(0);
  const ref                       = useRef(null);

  const fetchNotifs = useCallback(async () => {
    try {
      const res = await notificationService.getAll();
      setNotifs(res.data.notifications || []);
      setUnread(res.data.unread || 0);
    } catch { /* silent */ }
  }, []);

  // Poll every 30s for new notifications
  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifs]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = async () => {
    setBellKey(k => k + 1);
    setOpen(o => !o);
    if (!open && unread > 0) {
      await notificationService.markAllRead();
      setUnread(0);
      setNotifs(prev => prev.map(n => ({ ...n, is_read: 1 })));
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await notificationService.delete(id);
    setNotifs(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        onClick={handleOpen}
        className="p-2 text-gray-300 hover:text-white transition-colors rounded-full hover:bg-white/10 relative"
      >
        <span key={bellKey} className="inline-block animate-wiggle">
          <BellIcon />
        </span>
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-netflix-red rounded-full text-white text-[10px] font-bold flex items-center justify-center px-0.5">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 glass rounded-xl shadow-2xl shadow-black/60 overflow-hidden animate-scaleIn z-50">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <p className="text-white font-semibold text-sm">Notifications</p>
            {notifications.length > 0 && (
              <button
                onClick={async () => {
                  await Promise.all(notifications.map(n => notificationService.delete(n.id)));
                  setNotifs([]);
                }}
                className="text-gray-500 hover:text-gray-300 text-xs transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-3xl mb-2">🔔</p>
                <p className="text-gray-400 text-sm">No notifications yet</p>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  className={`flex items-start gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors group ${!n.is_read ? 'bg-white/5' : ''}`}
                >
                  <span className="text-xl flex-shrink-0 mt-0.5">{TYPE_ICON[n.type] || TYPE_ICON.default}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold">{n.title}</p>
                    <p className="text-gray-400 text-xs leading-relaxed mt-0.5">{n.message}</p>
                    <p className="text-gray-600 text-xs mt-1">{timeAgo(n.created_at)}</p>
                  </div>
                  <button
                    onClick={(e) => handleDelete(e, n.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-gray-300 transition-all flex-shrink-0 mt-0.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const BellIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);
