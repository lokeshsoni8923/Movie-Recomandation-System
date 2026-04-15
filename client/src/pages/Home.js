import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MovieRow from '../components/MovieRow';
import MovieCard from '../components/MovieCard';
import { movieService, recommendationService } from '../services/movieService';
import { useHistory } from '../hooks/useHistory';
import CinemaLoader from '../components/CinemaLoader';
import { useContentType } from '../context/ContentTypeContext';
import { useAuth } from '../context/AuthContext';
import PreferenceQuiz from '../components/PreferenceQuiz';

const AllIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
  </svg>
);

const MOVIE_CATEGORIES = [
  { key: 'trending',    label: 'Trending',     icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg> },
  { key: 'top_rated',   label: 'Top Rated',    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg> },
  { key: 'now_playing', label: 'Now Playing',  icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/></svg> },
  { key: 'upcoming',    label: 'Upcoming',     icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> },
  { key: 'action',      label: 'Action',       icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg> },
  { key: 'sci-fi',      label: 'Sci-Fi',       icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /><path d="M2 12h20" /></svg> },
  { key: 'drama',       label: 'Drama',        icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg> },
  { key: 'thriller',    label: 'Thriller',     icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg> },
  { key: 'comedy',      label: 'Comedy',       icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M8 13s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg> },
];

const TV_CATEGORIES = [
  { key: 'tv_popular',    label: 'Popular',      icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg> },
  { key: 'tv_top_rated',  label: 'Top Rated',    icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg> },
  { key: 'tv_on_air',     label: 'On Air Now',   icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg> },
  { key: 'tv_airing_today', label: 'Airing Today', icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { key: 'tv_drama',      label: 'Drama',        icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg> },
  { key: 'tv_comedy',     label: 'Comedy',       icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M8 13s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" /></svg> },
  { key: 'tv_scifi',      label: 'Sci-Fi',       icon: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /><path d="M2 12h20" /></svg> },
];

function HeroSkeleton() {
  return (
    <div className="relative w-full skeleton" style={{ height: '100svh' }}>
      <div className="absolute bottom-28 sm:bottom-36 left-6 sm:left-16 space-y-4">
        <div className="h-5 w-32 skeleton rounded-full" />
        <div className="h-12 w-80 skeleton rounded-lg" />
        <div className="h-4 w-96 skeleton rounded" />
        <div className="flex gap-3 mt-4">
          <div className="h-11 w-32 skeleton rounded-full" />
          <div className="h-11 w-32 skeleton rounded-full" />
        </div>
      </div>
    </div>
  );
}

function HeroSlider({ movies, onPlay, onInfo, contentType }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef              = useRef(null);

  const goTo = useCallback((idx) => {
    if (idx === current) return;
    setCurrent(idx);
  }, [current]);

  const goNext = useCallback(() => setCurrent(c => (c + 1) % movies.length), [movies.length]);
  const goPrev = useCallback(() => setCurrent(c => (c - 1 + movies.length) % movies.length), [movies.length]);

  useEffect(() => {
    if (paused || movies.length < 2) return;
    timerRef.current = setInterval(goNext, 5000);
    return () => clearInterval(timerRef.current);
  }, [paused, goNext, movies.length]);

  if (!movies.length) return null;

  const movie  = movies[current];
  const genres = Array.isArray(movie.genres) ? movie.genres : [];

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height: '100svh' }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* All slide backdrops stacked — CSS opacity crossfade */}
      {movies.map((m, i) => (
        <img
          key={m.id}
          src={m.backdrop_url || m.poster_url}
          alt={m.title}
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700"
          style={{ opacity: i === current ? 1 : 0, zIndex: 1 }}
        />
      ))}

      {/* Gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" style={{ zIndex: 2 }} />
      <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark from-10% via-black/50 to-black/20" style={{ zIndex: 2 }} />

      {/* Content — re-mounts on slide change for fadeInUp animation */}
      <div
        key={current}
        className="absolute bottom-28 sm:bottom-36 left-4 sm:left-16 right-4 sm:right-1/3 animate-fadeInUp"
        style={{ zIndex: 3 }}
      >
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="bg-netflix-red text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse2">
            {contentType === 'tv' ? '● ON AIR' : '● TRENDING'}
          </span>
          {movie.rating > 0 && (
            <span className="glass text-yellow-400 text-xs font-bold px-2.5 py-1 rounded-full">★ {movie.rating} / 10</span>
          )}
          {movie.release_year && (
            <span className="glass text-gray-300 text-xs px-2.5 py-1 rounded-full">{movie.release_year}</span>
          )}
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-heading text-white leading-tight mb-3 drop-shadow-2xl">
          {movie.title}
        </h1>

        <div className="flex gap-2 mb-4 flex-wrap">
          {genres.slice(0, 4).map(g => (
            <span key={g} className="text-xs text-gray-300 border border-gray-600 px-2.5 py-0.5 rounded-full">{g}</span>
          ))}
        </div>

        <p className="text-gray-300 text-sm sm:text-base leading-relaxed line-clamp-2 sm:line-clamp-3 mb-6 max-w-xl">
          {movie.description}
        </p>

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => onPlay(movie)}
            className="flex items-center gap-2 bg-white text-black font-bold px-6 sm:px-8 py-2.5 sm:py-3 rounded-full hover:bg-gray-200 transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg text-sm sm:text-base"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
            Play Now
          </button>
          <button
            onClick={() => onInfo(movie)}
            className="flex items-center gap-2 glass text-white font-semibold px-6 sm:px-8 py-2.5 sm:py-3 rounded-full hover:bg-white/20 transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            More Info
          </button>
        </div>
      </div>


      {/* Dot indicators */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2" style={{ zIndex: 4 }}>
        {movies.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="rounded-full transition-all duration-500"
            style={{
              width: '8px',
              height: '8px',
              background: i === current ? '#e50914' : 'rgba(255,255,255,0.3)',
              transform: i === current ? 'scale(1.3)' : 'scale(1)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ── See-All page ────────────────────────────────────────────────────────────
function SeeAllPage({ category, label, type, onBack, onMovieClick }) {
  const [movies, setMovies]   = useState([]);
  const [offset, setOffset]   = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const loaderRef             = useRef(null);
  const LIMIT = 42;

  const loadMore = useCallback(async (currentOffset) => {
    if (loading) return;
    setLoading(true);
    try {
      let data = [];
      if (category === 'recommended') {
        if (currentOffset === 0) {
          const res = await recommendationService.get();
          data = res.data?.movies || [];
        } else {
          const res = await movieService.getByCategory('top_rated', LIMIT, currentOffset - 42, type);
          data = res.data || [];
        }
        setHasMore(data.length >= LIMIT || currentOffset === 0);
        setOffset(currentOffset + data.length);
      } else {
        const res = await movieService.getByCategory(category, LIMIT, currentOffset, type);
        data = res.data || [];
        setHasMore(data.length === LIMIT);
        setOffset(currentOffset + data.length);
      }
      setMovies(prev => currentOffset === 0 ? data : [...prev, ...data]);
    } finally {
      setLoading(false);
    }
  }, [category, type, loading]);

  useEffect(() => { loadMore(0); }, []);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && hasMore && !loading) loadMore(offset); },
      { threshold: 0.1 }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading, offset, loadMore]);

  return (
    <div className="pt-24 px-4 sm:px-8 min-h-screen animate-fadeIn">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-white text-xl font-bold">{label}</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
        {movies.map((movie, i) => (
          <div key={movie.id} className="animate-fadeIn" style={{ animationDelay: `${Math.min(i * 20, 300)}ms`, animationFillMode: 'both' }}>
            <MovieCard movie={movie} onClick={() => onMovieClick(movie)} />
          </div>
        ))}
      </div>
      {/* Infinite scroll trigger */}
      <div ref={loaderRef} className="flex justify-center py-8">
        {loading && <div className="w-8 h-8 border-2 border-netflix-red border-t-transparent rounded-full animate-spin" />}
      </div>
    </div>
  );
}
// ────────────────────────────────────────────────────────────────────────────

export default function Home() {
  const { contentType, changeContentType } = useContentType();
  const { user, updateUser }              = useAuth();
  const [rows, setRows]               = useState({});
  const [loadingTabs, setLoadingTabs] = useState(new Set());
  const [recommendations, setRecs]    = useState([]);
  const [heroMovies, setHeroMovies]   = useState([]);
  const [searchResults, setSearch]    = useState(null);
  const [loading, setLoading]         = useState(true);
  const [loaderExiting, setLoaderExiting] = useState(false);
  const [showLoader, setShowLoader]   = useState(true);
  const [activeTab, setActiveTab]     = useState('all');
  const [seeAll, setSeeAll]           = useState(null);
  const [showQuiz, setShowQuiz]       = useState(false);
  const [searchParams]                = useSearchParams();
  const { logWatch }                  = useHistory();
  const navigate                      = useNavigate();
  const searchQuery                   = searchParams.get('search');

  const CATEGORIES = contentType === 'movie' ? MOVIE_CATEGORIES : TV_CATEGORIES;

  const rowsRef = useRef(rows);
  const loadingTabsRef = useRef(loadingTabs);
  useEffect(() => { rowsRef.current = rows; }, [rows]);
  useEffect(() => { loadingTabsRef.current = loadingTabs; }, [loadingTabs]);

  const fetchCategory = useCallback(async (key, type) => {
    if (rowsRef.current[key] || loadingTabsRef.current.has(key)) return;
    setLoadingTabs(prev => new Set(prev).add(key));
    try {
      const res = await movieService.getByCategory(key, 20, 0, type);
      setRows(prev => ({ ...prev, [key]: res.data || [] }));
    } catch {
      setRows(prev => ({ ...prev, [key]: [] }));
    } finally {
      setLoadingTabs(prev => { const s = new Set(prev); s.delete(key); return s; });
    }
  }, []);

  const handleContentTypeChange = useCallback((type) => {
    changeContentType(type);
  }, [changeContentType]);

  // Reset rows + tab when contentType changes
  const prevContentType = useRef(contentType);
  useEffect(() => {
    if (prevContentType.current === contentType) return;
    prevContentType.current = contentType;
    setActiveTab('all');
    setRows({});
    setHeroMovies([]);
    setRecs([]);
    setSeeAll(null);
    setLoading(true);
    setLoaderExiting(false);
    setShowLoader(true);
  }, [contentType]);

  // Show quiz if user has no preferences yet
  useEffect(() => {
    if (user && (!user.preferred_genres || user.preferred_genres.length === 0)) {
      setShowQuiz(true);
    }
  }, [user]);

  const handleQuizDone = useCallback((genres) => {
    setShowQuiz(false);
    updateUser({ preferred_genres: genres });
    setRecs([]);
    recommendationService.get()
      .then(res => {
        const movies = res.data?.movies || res.data || [];
        setRecs(Array.isArray(movies) ? movies : []);
      })
      .catch(() => {
        // ML service down — fetch genre-based from regular movie endpoint
        const genrePromises = genres.slice(0, 3).map(g =>
          movieService.getByCategory(g.toLowerCase(), 15, 0, contentType).catch(() => ({ data: [] }))
        );
        Promise.all(genrePromises).then(results => {
          const seen = new Set();
          const merged = results.flatMap(r => r.data || []).filter(m => {
            if (seen.has(m.id)) return false;
            seen.add(m.id);
            return true;
          });
          setRecs(merged.slice(0, 40));
        });
      });
  }, [updateUser, contentType]);

  // Initial load
  useEffect(() => {
    if (searchQuery) {
      setLoading(true);
      movieService.search(searchQuery)
        .then(res => setSearch(res.data))
        .finally(() => setLoading(false));
      return;
    }
    const initCat = contentType === 'movie' ? 'trending' : 'tv_popular';
    setSearch(null);
    setLoading(true);
    const minDelay = new Promise(resolve => setTimeout(resolve, 1000));
    Promise.all([
      recommendationService.get().catch(() => ({ data: { movies: [] } })),
      movieService.getByCategory(initCat, 20, 0, contentType).catch(() => ({ data: [] })),
      minDelay,
    ]).then(([recRes, firstRes]) => {
      const recs = recRes.data?.movies || recRes.data || [];
      const first = firstRes.data || [];
      setRecs(Array.isArray(recs) ? recs : []);
      setRows({ [initCat]: first });
      setHeroMovies((first.length ? first : recs).slice(0, 5));
    }).finally(() => {
      setLoading(false);
      setLoaderExiting(true);
      setTimeout(() => setShowLoader(false), 500);
    });
  }, [searchQuery, contentType]);

  // Lazy-fetch on tab change, or fetch all remaining when on 'all' tab
  useEffect(() => {
    if (loading) return;
    if (activeTab === 'all') {
      CATEGORIES.forEach(c => fetchCategory(c.key, contentType));
    } else {
      fetchCategory(activeTab, contentType);
    }
  }, [activeTab, contentType, fetchCategory, loading]);

  const handleMovieClick = useCallback((movie) => {
    logWatch(movie.id, 0);
    navigate(`/movie/${movie.id}`);
  }, [logWatch, navigate]);

  const handleSeeAll = useCallback((key, label) => {
    setSeeAll({ key, label });
  }, []);

  const visibleCategories = activeTab === 'all' ? CATEGORIES : CATEGORIES.filter(c => c.key === activeTab);

  // Show See-All page when triggered
  if (seeAll) return (
    <SeeAllPage
      category={seeAll.key}
      label={seeAll.label}
      type={contentType}
      onBack={() => setSeeAll(null)}
      onMovieClick={handleMovieClick}
    />
  );

  if (showLoader) return <CinemaLoader text="Fetching content..." exiting={loaderExiting} />;

  if (searchResults) return (
    <div className="pt-24 px-4 sm:px-8 min-h-screen animate-fadeIn">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-white text-xl font-bold">
          Results for <span className="text-netflix-red">"{searchQuery}"</span>
          <span className="text-gray-500 text-base font-normal ml-2">({searchResults.length} found)</span>
        </h2>
      </div>
      {searchResults.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-6xl mb-4">🎬</div>
          <p className="text-white text-xl font-semibold mb-2">No results found</p>
          <p className="text-gray-400">Try a different title, genre, or director</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {searchResults.map((movie, i) => (
            <div key={movie.id} className="animate-fadeIn" style={{ animationDelay: `${i * 30}ms`, animationFillMode: 'both' }}>
              <MovieCard movie={movie} onClick={() => handleMovieClick(movie)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen animate-fadeIn">
      {/* Preference Quiz Overlay */}
      {showQuiz && (
        <PreferenceQuiz
          onDone={handleQuizDone}
          onSkip={() => setShowQuiz(false)}
        />
      )}

      {/* Hero Slider */}
      <HeroSlider movies={heroMovies} onPlay={handleMovieClick} onInfo={handleMovieClick} contentType={contentType} />

      <div className="relative mt-0 z-10">
        {/* Genre filter tabs */}
        <div className="flex gap-2.5 overflow-x-auto scrollbar-hide px-4 sm:px-8 py-5">
          {[{ key: 'all', label: 'All', icon: <AllIcon /> }, ...CATEGORIES].map(c => {
            const active = activeTab === c.key;
            return (
              <button
                key={c.key}
                onClick={() => setActiveTab(c.key)}
                className={`group flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 relative overflow-hidden ${
                  active
                    ? 'text-white shadow-lg shadow-netflix-red/40 scale-105'
                    : 'text-gray-400 hover:text-white hover:scale-105'
                }`}
                style={active ? {
                  background: 'linear-gradient(135deg, #e50914 0%, #b0060f 100%)',
                  border: '1px solid rgba(229,9,20,0.6)',
                } : {
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                {/* hover bg fill */}
                {!active && (
                  <span className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl" />
                )}
                {/* icon with color pop when active */}
                <span className={`relative z-10 transition-colors duration-200 ${
                  active ? 'text-white' : 'text-gray-500 group-hover:text-netflix-red'
                }`}>
                  {c.icon}
                </span>
                <span className="relative z-10">{c.label}</span>
                {/* bottom glow line when active */}
                {active && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-white/50 rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Recommendations */}
        {activeTab === 'all' && recommendations.length > 0 && (
          <div>
            <div className="flex items-center justify-between px-4 sm:px-8 mb-1">
              <span />
              <button
                onClick={() => setShowQuiz(true)}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-netflix-red transition-colors py-1 px-3 rounded-full"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                Tune Taste
              </button>
            </div>
            <MovieRow
              title="✨ Recommended For You"
              movies={recommendations}
              onMovieClick={handleMovieClick}
              onSeeAll={() => handleSeeAll('recommended', '✨ Recommended For You')}
            />
          </div>
        )}
        {activeTab === 'all' && recommendations.length === 0 && !loading && (
          <div className="px-4 sm:px-8 py-6">
            <button
              onClick={() => setShowQuiz(true)}
              className="flex items-center gap-3 w-full max-w-sm p-4 rounded-xl text-left transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, rgba(229,9,20,0.15) 0%, rgba(229,9,20,0.05) 100%)',
                border: '1px dashed rgba(229,9,20,0.4)',
              }}
            >
              <span className="text-2xl">🎯</span>
              <div>
                <p className="text-white font-semibold text-sm">Get personalized picks</p>
                <p className="text-gray-400 text-xs mt-0.5">Tell us what you like → we'll recommend movies</p>
              </div>
              <svg className="w-4 h-4 text-netflix-red ml-auto flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        {/* Category rows */}
        {visibleCategories.map(c => (
          loadingTabs.has(c.key) ? (
            <div key={c.key} className="mb-8 sm:mb-12 px-4 sm:px-8">
              <div className="h-5 w-40 skeleton rounded mb-4" />
              <div className="flex gap-3">
                {[1,2,3,4,5,6].map(j => (
                  <div key={j} className="flex-shrink-0 w-36 sm:w-40">
                    <div className="h-48 sm:h-56 skeleton rounded-lg" />
                    <div className="h-3 w-24 skeleton rounded mt-2" />
                  </div>
                ))}
              </div>
            </div>
          ) : rows[c.key]?.length > 0 && (
            <MovieRow
              key={c.key}
              title={c.label}
              movies={rows[c.key]}
              onMovieClick={handleMovieClick}
              onSeeAll={() => handleSeeAll(c.key, c.label)}
            />
          )
        ))}
      </div>
    </div>
  );
}
