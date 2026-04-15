import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { watchlistService } from '../services/movieService';
import { useFetch } from '../hooks/useFetch';
import MovieCard from '../components/MovieCard';

export default function Watchlist() {
  const navigate = useNavigate();
  const [removed, setRemoved] = useState(new Set());

  const { data, loading } = useFetch(() => watchlistService.getAll(), []);
  const movies = (data || []).filter(m => !removed.has(m.id));

  const handleRemove = useCallback(async (e, movieId) => {
    e.stopPropagation();
    await watchlistService.remove(movieId);
    setRemoved(prev => new Set(prev).add(movieId));
  }, []);

  return (
    <div className="pt-24 px-4 sm:px-8 min-h-screen animate-fadeIn">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-white text-2xl font-black">My Watchlist</h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {[...Array(12)].map((_, i) => (
            <div key={i}>
              <div className="h-48 sm:h-56 skeleton rounded-lg" />
              <div className="h-3 w-24 skeleton rounded mt-2" />
            </div>
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="text-6xl mb-4">🔖</div>
          <p className="text-white text-xl font-semibold mb-2">Your watchlist is empty</p>
          <p className="text-gray-400 mb-6">Save movies and series to watch later</p>
          <button onClick={() => navigate('/')} className="bg-netflix-red text-white font-semibold px-8 py-3 rounded-full hover:bg-red-700 transition-colors">
            Browse Content
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {movies.map((movie, i) => (
            <div key={movie.id} className="relative group/item animate-fadeIn"
              style={{ animationDelay: `${Math.min(i * 30, 300)}ms`, animationFillMode: 'both' }}>
              <MovieCard movie={movie} onClick={() => navigate(`/movie/${movie.id}`)} />
              <button
                onClick={(e) => handleRemove(e, movie.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 border border-white/20 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity hover:bg-netflix-red hover:border-netflix-red z-10"
                title="Remove from watchlist"
              >
                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
