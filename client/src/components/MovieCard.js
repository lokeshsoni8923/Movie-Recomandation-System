import { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { trailerService } from '../services/trailerService';

function TrailerPopup({ movie, trailerKey, anchorEl }) {
  const [pos, setPos] = useState(null);

  useEffect(() => {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const popupW = 320;
    const popupH = 220;
    const gap = 12;

    let left = rect.right + gap;
    let top  = rect.top - popupH / 4;

    // flip to left if not enough space on right
    if (left + popupW > window.innerWidth - 8) {
      left = rect.left - popupW - gap;
    }
    // clamp vertically
    top = Math.max(8, Math.min(top, window.innerHeight - popupH - 8));

    setPos({ left, top, width: popupW, height: popupH });
  }, [anchorEl]);

  if (!pos) return null;

  return createPortal(
    <div
      className="fixed z-[9999] rounded-xl overflow-hidden shadow-2xl shadow-black/80 animate-scaleIn"
      style={{ left: pos.left, top: pos.top, width: pos.width, height: pos.height }}
    >
      {trailerKey ? (
        <iframe
          src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&loop=1&playlist=${trailerKey}&rel=0&showinfo=0`}
          title={movie.title}
          allow="autoplay; encrypted-media"
          className="w-full h-full"
          style={{ border: 'none', transform: 'scale(1.08)', transformOrigin: 'center' }}
        />
      ) : (
        <img
          src={movie.backdrop_url || movie.poster_url}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 py-2">
        <p className="text-white text-xs font-semibold truncate">{movie.title}</p>
        {movie.release_year && <p className="text-gray-400 text-xs">{movie.release_year}</p>}
      </div>
    </div>,
    document.body
  );
}

export default function MovieCard({ movie, onClick }) {
  const [trailerKey, setTrailerKey] = useState(null);
  const [hovered, setHovered]       = useState(false);
  const [imgLoaded, setImgLoaded]   = useState(false);
  const fetchedRef  = useRef(false);
  const hoverTimer  = useRef(null);
  const cardRef     = useRef(null);

  const handleMouseEnter = useCallback(() => {
    hoverTimer.current = setTimeout(() => {
      setHovered(true);
      if (!fetchedRef.current) {
        fetchedRef.current = true;
        trailerService.getTrailer(movie.id)
          .then(res => setTrailerKey(res.data.youtube_key || null))
          .catch(() => {});
      }
    }, 400);
  }, [movie.id]);

  const handleMouseLeave = useCallback(() => {
    clearTimeout(hoverTimer.current);
    setHovered(false);
  }, []);

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={e => e.key === 'Enter' && onClick()}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="flex-shrink-0 w-36 sm:w-40 md:w-44 cursor-pointer focus:outline-none group"
    >
      <div
        className="relative rounded-lg overflow-hidden transition-transform duration-300 group-hover:scale-105 group-hover:shadow-xl group-hover:shadow-black/60"
        style={{ aspectRatio: '2/3' }}
      >
        {!imgLoaded && <div className="absolute inset-0 skeleton rounded-lg" />}
        <img
          src={movie.poster_url || 'https://via.placeholder.com/160x240?text=No+Image'}
          alt={movie.title}
          onLoad={() => setImgLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/70 to-transparent" />
      </div>

      <div className="mt-1.5 px-0.5">
        <p className="text-white text-xs font-medium truncate">{movie.title}</p>
        <p className="text-gray-500 text-xs">{movie.release_year}</p>
      </div>

      {hovered && (
        <TrailerPopup movie={movie} trailerKey={trailerKey} anchorEl={cardRef.current} />
      )}
    </div>
  );
}
