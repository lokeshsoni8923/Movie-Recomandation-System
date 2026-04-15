import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useContentType } from '../context/ContentTypeContext';
import Settings from '../pages/Settings';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { contentType, changeContentType } = useContentType();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [query, setQuery]         = useState('');
  const [scrolled, setScrolled]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  // Close dropdowns on route change
  useEffect(() => {
    setMenuOpen(false);
    setShowProfile(false);
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'bg-netflix-dark/95 backdrop-blur-md shadow-lg shadow-black/50' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}>
        <div className="flex items-center justify-between px-4 sm:px-8 py-3 sm:py-4">

          {/* Left — Logo + Nav Links */}
          <div className="flex items-center gap-6 sm:gap-10">
            <Link to="/" className="flex items-center gap-1 group">
              <span className="text-netflix-red font-black text-2xl sm:text-3xl tracking-tighter transition-all duration-300 group-hover:drop-shadow-[0_0_12px_#e50914]">
                CINE
              </span>
              <span className="text-white font-black text-2xl sm:text-3xl tracking-tighter">AI</span>
            </Link>

            <div className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link to="/" className={`transition-colors duration-200 hover:text-white ${
                location.pathname === '/' ? 'text-white' : 'text-gray-400'
              }`}>
                Home
              </Link>

              {/* Movies / Web Series toggle */}
              <button
                onClick={() => changeContentType('movie')}
                className={`transition-colors duration-200 hover:text-white ${
                  contentType === 'movie' ? 'text-white' : 'text-gray-400'
                }`}
              >
                Movies
              </button>
              <button
                onClick={() => changeContentType('tv')}
                className={`transition-colors duration-200 hover:text-white ${
                  contentType === 'tv' ? 'text-white' : 'text-gray-400'
                }`}
              >
                Web Series
              </button>

              {user?.is_admin && (
                <Link to="/admin" className={`transition-colors duration-200 hover:text-white ${
                  location.pathname === '/admin' ? 'text-netflix-red' : 'text-gray-400'
                }`}>
                  Analytics
                </Link>
              )}
            </div>
          </div>

          {/* Right — Search + Profile */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* Search */}
            <div className="flex items-center">
              {searchOpen ? (
                <form onSubmit={handleSearch} className="flex items-center animate-scaleIn">
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onBlur={() => !query && setSearchOpen(false)}
                    placeholder="Titles, genres, directors..."
                    className="bg-black/80 border border-gray-500 text-white text-sm px-4 py-2 rounded-l-full outline-none focus:border-netflix-red transition-colors w-40 sm:w-64"
                  />
                  <button type="submit" className="bg-netflix-red px-3 py-2 rounded-r-full hover:bg-red-700 transition-colors">
                    <SearchIcon />
                  </button>
                </form>
              ) : (
                <button onClick={() => setSearchOpen(true)} className="p-2 text-gray-300 hover:text-white transition-colors rounded-full hover:bg-white/10">
                  <SearchIcon />
                </button>
              )}
            </div>

            {/* Watchlist */}
            <Link to="/watchlist" className="hidden sm:flex p-2 text-gray-300 hover:text-white transition-colors rounded-full hover:bg-white/10" title="My Watchlist">
              <BookmarkIcon />
            </Link>

            {/* Notification bell */}
            <NotificationDropdown />

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => setShowProfile(p => !p)}
                className="flex items-center gap-2 group"
              >
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url} alt="avatar"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-md object-cover ring-2 ring-transparent group-hover:ring-netflix-red transition-all duration-200"
                  />
                ) : (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center text-white font-bold text-sm ring-2 ring-transparent group-hover:ring-netflix-red transition-all duration-200"
                    style={{ background: user?.avatar_color || 'linear-gradient(135deg,#e50914,#b00610)' }}>
                    {initials}
                  </div>
                )}
                <ChevronIcon className={`hidden sm:block text-gray-400 transition-transform duration-200 ${showProfile ? 'rotate-180' : ''}`} />
              </button>

              {showProfile && (
                <div className="absolute right-0 top-12 w-52 glass rounded-xl shadow-2xl py-2 animate-scaleIn">
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-white font-semibold text-sm">{user?.username}</p>
                    <p className="text-gray-400 text-xs truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => { setShowProfile(false); setShowSettings(true); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2"
                  >
                    <SettingsIcon /> Settings
                  </button>
                  <button
                    onClick={() => { setShowProfile(false); logout(); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2"
                  >
                    <LogoutIcon /> Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen(p => !p)} className="md:hidden p-2 text-gray-300 hover:text-white">
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden glass border-t border-white/10 px-4 py-4 flex flex-col gap-3 animate-fadeIn">
            <Link to="/" className="text-white font-medium py-2 border-b border-white/10">Home</Link>
            <div className="flex gap-2 py-2 border-b border-white/10">
              <button
                onClick={() => { changeContentType('movie'); setMenuOpen(false); }}
                className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-all ${
                  contentType === 'movie' ? 'bg-netflix-red text-white' : 'text-gray-400 border border-white/10'
                }`}
              >
                🎬 Movies
              </button>
              <button
                onClick={() => { changeContentType('tv'); setMenuOpen(false); }}
                className={`flex-1 py-1.5 rounded-full text-xs font-bold transition-all ${
                  contentType === 'tv' ? 'bg-netflix-red text-white' : 'text-gray-400 border border-white/10'
                }`}
              >
                📺 Web Series
              </button>
            </div>
            {user?.is_admin && <Link to="/admin" className="text-gray-300 py-2 border-b border-white/10">Analytics</Link>}
            <form onSubmit={handleSearch} className="flex mt-1">
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search movies..."
                className="flex-1 bg-white/10 text-white text-sm px-4 py-2 rounded-l-full outline-none"
              />
              <button type="submit" className="bg-netflix-red px-4 py-2 rounded-r-full text-sm font-medium">Go</button>
            </form>
          </div>
        )}
      </nav>
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </>
  );
}

const BookmarkIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
  </svg>
);
const SearchIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
  </svg>
);
const ChevronIcon = ({ className }) => (
  <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);
const LogoutIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
  </svg>
);
const SettingsIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);
const MenuIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const CloseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);
