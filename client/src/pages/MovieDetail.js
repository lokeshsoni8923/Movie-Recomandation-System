import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { movieService, ratingService, watchlistService } from '../services/movieService';
import { trailerService } from '../services/trailerService';
import { useHistory } from '../hooks/useHistory';
import { useFetch } from '../hooks/useFetch';
import StarRating from '../components/StarRating';
import CinemaLoader from '../components/CinemaLoader';

export default function MovieDetail() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { logWatch } = useHistory();
  const [showTrailer, setShowTrailer]       = useState(false);
  const [expandedSeason, setExpandedSeason] = useState(null);
  const [inWatchlist, setInWatchlist]       = useState(false);
  const [wlLoading, setWlLoading]           = useState(false);

  const { data: movie,   loading } = useFetch(() => movieService.getById(id), [id]);
  const { data: details }          = useFetch(() => movieService.getDetails(id), [id]);
  const { data: ratingStats }      = useFetch(() => ratingService.getMovieRating(id), [id]);
  const { data: userRatings }       = useFetch(() => ratingService.getAll(), []);
  const myRating = userRatings?.find(r => r.movie_id === parseInt(id))?.rating || 0;
  const { data: trailerData }      = useFetch(() => trailerService.getTrailer(id), [id]);
  const { data: wlStatus }         = useFetch(() => watchlistService.getStatus(id), [id]);
  const trailerKey = trailerData?.youtube_key;

  useEffect(() => { if (wlStatus) setInWatchlist(wlStatus.inWatchlist); }, [wlStatus]);

  const handleWatchlist = async () => {
    setWlLoading(true);
    try {
      if (inWatchlist) {
        await watchlistService.remove(id);
        setInWatchlist(false);
      } else {
        await watchlistService.add(parseInt(id));
        setInWatchlist(true);
      }
    } finally { setWlLoading(false); }
  };


  if (loading) return <CinemaLoader text="Loading movie..." />;

  if (!movie) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="text-6xl">🎬</div>
      <p className="text-gray-400 text-lg">Not found</p>
      <button onClick={() => navigate('/')} className="text-netflix-red hover:underline">Go Home</button>
    </div>
  );

  const genres  = Array.isArray(movie.genres) ? movie.genres : [];
  const isTv    = movie.type === 'tv';
  const cast    = details?.cast || (Array.isArray(movie.cast) ? movie.cast.map(name => ({ name })) : []);
  const seasons = details?.seasons || [];

  return (
    <div className="min-h-screen animate-fadeIn">

      {/* ── Hero ── */}
      <div className="relative h-[50vh] sm:h-[65vh] w-full overflow-hidden">
        {showTrailer && trailerKey ? (
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&controls=1&modestbranding=1&rel=0`}
            title={movie.title} allow="autoplay; encrypted-media; fullscreen"
            className="w-full h-full animate-fadeIn" style={{ border: 'none' }}
          />
        ) : (
          <>
            <img src={movie.backdrop_url || movie.poster_url} alt={movie.title}
              className="w-full h-full object-cover object-top" />
            {trailerKey && (
              <button onClick={() => setShowTrailer(true)} className="absolute inset-0 flex items-center justify-center group">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/60 flex items-center justify-center group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300 shadow-2xl">
                  <svg className="w-7 h-7 sm:w-9 sm:h-9 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                </div>
              </button>
            )}
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-dark via-black/20 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent pointer-events-none" />
        <button onClick={() => navigate(-1)} className="absolute top-20 left-4 sm:left-8 glass p-2 rounded-full hover:bg-white/20 transition-colors z-10">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        {showTrailer && (
          <button onClick={() => setShowTrailer(false)} className="absolute top-20 right-4 sm:right-8 glass p-2 rounded-full hover:bg-white/20 transition-colors z-10">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Details ── */}
      <div className="px-4 sm:px-8 md:px-16 py-6 sm:py-10 max-w-6xl">
        <div className="animate-fadeInUp">

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {isTv && <span className="bg-blue-600/30 border border-blue-500/50 text-blue-300 text-xs font-bold px-3 py-1 rounded-full">📺 Web Series</span>}
            {movie.release_year && <span className="glass text-gray-300 text-xs px-3 py-1 rounded-full">{movie.release_year}</span>}
            {movie.rating > 0 && <span className="glass text-yellow-400 text-xs font-bold px-3 py-1 rounded-full">★ {movie.rating} / 10</span>}
            {details?.status && <span className="glass text-gray-300 text-xs px-3 py-1 rounded-full">{details.status}</span>}
            {isTv && details?.number_of_seasons > 0 && (
              <span className="glass text-gray-300 text-xs px-3 py-1 rounded-full">{details.number_of_seasons} Season{details.number_of_seasons > 1 ? 's' : ''}</span>
            )}
            {isTv && details?.number_of_episodes > 0 && (
              <span className="glass text-gray-300 text-xs px-3 py-1 rounded-full">{details.number_of_episodes} Episodes</span>
            )}
            {!isTv && details?.runtime && (
              <span className="glass text-gray-300 text-xs px-3 py-1 rounded-full">⏱ {Math.floor(details.runtime / 60)}h {details.runtime % 60}m</span>
            )}
            {ratingStats?.total > 0 && <span className="glass text-gray-400 text-xs px-3 py-1 rounded-full">{ratingStats.total} ratings</span>}
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading text-white mb-2 leading-tight">{movie.title}</h1>

          {/* Tagline */}
          {details?.tagline && <p className="text-gray-400 italic text-sm mb-4">"{details.tagline}"</p>}

          {/* Genres */}
          <div className="flex flex-wrap gap-2 mb-6">
            {genres.map(g => (
              <span key={g} className="bg-netflix-red/20 border border-netflix-red/40 text-netflix-red text-xs font-medium px-3 py-1 rounded-full">{g}</span>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3 mb-8">
            <button onClick={() => setShowTrailer(true)} className="flex items-center gap-2 bg-white text-black font-bold px-6 sm:px-8 py-3 rounded-full hover:bg-gray-200 transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg text-sm sm:text-base">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              {trailerKey ? 'Watch Trailer' : 'Play'}
            </button>
            <button
              onClick={handleWatchlist}
              disabled={wlLoading}
              className={`flex items-center gap-2 font-semibold px-6 sm:px-8 py-3 rounded-full transition-all duration-200 hover:scale-105 active:scale-95 text-sm sm:text-base ${
                inWatchlist
                  ? 'bg-netflix-red text-white hover:bg-red-700'
                  : 'glass text-white hover:bg-white/20'
              }`}
            >
              <svg className="w-5 h-5" fill={inWatchlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              {inWatchlist ? 'Saved' : 'Watchlist'}
            </button>
          </div>

          {/* Description */}
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-8 max-w-3xl">{movie.description}</p>

          {/* ── Info Grid ── */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-10">
            {/* TV: creators */}
            {isTv && details?.creators?.length > 0 && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Created By</p>
                <p className="text-white font-semibold text-sm">{details.creators.join(', ')}</p>
              </div>
            )}
            {/* TV: network */}
            {isTv && details?.networks?.length > 0 && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Network</p>
                <p className="text-white font-semibold text-sm">{details.networks.join(', ')}</p>
              </div>
            )}
            {/* TV: episode runtime */}
            {isTv && details?.runtime && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Ep. Runtime</p>
                <p className="text-white font-semibold text-sm">{details.runtime} min</p>
              </div>
            )}
            {/* Movie: director */}
            {!isTv && details?.crew?.director && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Director</p>
                <p className="text-white font-semibold text-sm">{details.crew.director}</p>
              </div>
            )}
            {/* Movie: screenplay */}
            {!isTv && details?.crew?.screenplay && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Screenplay</p>
                <p className="text-white font-semibold text-sm">{details.crew.screenplay}</p>
              </div>
            )}
            {/* Movie: budget */}
            {!isTv && details?.budget > 0 && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Budget</p>
                <p className="text-white font-semibold text-sm">${(details.budget / 1e6).toFixed(0)}M</p>
              </div>
            )}
            {/* Movie: revenue */}
            {!isTv && details?.revenue > 0 && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Box Office</p>
                <p className="text-white font-semibold text-sm">${(details.revenue / 1e6).toFixed(0)}M</p>
              </div>
            )}
            {/* Fallback director from DB */}
            {!isTv && !details?.crew?.director && movie.director && (
              <div className="glass rounded-xl p-4">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1">Director</p>
                <p className="text-white font-semibold text-sm">{movie.director}</p>
              </div>
            )}
          </div>

          {/* ── Cast ── */}
          {cast.length > 0 && (
            <div className="mb-10">
              <h2 className="text-white font-bold text-lg mb-4">Main Cast</h2>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                {cast.map((c, i) => (
                  <div key={i} className="flex-shrink-0 w-24 text-center">
                    <div className="w-20 h-20 rounded-full mx-auto mb-2 overflow-hidden bg-white/10 border border-white/10">
                      {c.photo
                        ? <img src={c.photo} alt={c.name} className="w-full h-full object-cover" loading="lazy" />
                        : <div className="w-full h-full flex items-center justify-center text-2xl text-gray-500">👤</div>
                      }
                    </div>
                    <p className="text-white text-xs font-semibold leading-tight">{c.name}</p>
                    {c.character && <p className="text-gray-500 text-xs mt-0.5 truncate">{c.character}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Seasons (TV only) ── */}
          {isTv && seasons.length > 0 && (
            <div className="mb-10">
              <h2 className="text-white font-bold text-lg mb-4">
                Seasons
                <span className="text-gray-500 font-normal text-sm ml-2">({seasons.length})</span>
              </h2>
              <div className="space-y-3">
                {seasons.map(s => (
                  <div key={s.season_number} className="glass rounded-xl overflow-hidden">
                    <button
                      onClick={() => setExpandedSeason(expandedSeason === s.season_number ? null : s.season_number)}
                      className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors text-left"
                    >
                      {s.poster_url
                        ? <img src={s.poster_url} alt={s.name} className="w-12 h-16 object-cover rounded-lg flex-shrink-0" loading="lazy" />
                        : <div className="w-12 h-16 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 text-gray-500 text-xs">S{s.season_number}</div>
                      }
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold">{s.name}</p>
                        <p className="text-gray-400 text-sm">{s.episode_count} Episodes{s.air_date ? ` · ${s.air_date.split('-')[0]}` : ''}</p>
                      </div>
                      <svg
                        className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${expandedSeason === s.season_number ? 'rotate-180' : ''}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {expandedSeason === s.season_number && s.overview && (
                      <div className="px-4 pb-4 border-t border-white/10">
                        <p className="text-gray-400 text-sm leading-relaxed mt-3">{s.overview}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Rating ── */}
          <div className="glass rounded-2xl p-5 sm:p-6 inline-block">
            <p className="text-white font-semibold mb-3 text-sm">Rate this {isTv ? 'series' : 'movie'}</p>
            <StarRating movieId={parseInt(id)} initialRating={myRating} />
            {ratingStats?.avg_rating && (
              <p className="text-gray-400 text-xs mt-2">
                Community avg: <span className="text-yellow-400 font-bold">★ {ratingStats.avg_rating}</span>
                <span className="ml-1">({ratingStats.total} votes)</span>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
