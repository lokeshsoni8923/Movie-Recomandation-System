import { useRef, useState } from 'react';
import MovieCard from './MovieCard';

export default function MovieRow({ title, movies = [], onMovieClick, onSeeAll }) {
  const rowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft]   = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  };

  const scroll = (dir) => {
    rowRef.current?.scrollBy({ left: dir * 400, behavior: 'smooth' });
    setTimeout(updateScrollState, 400);
  };

  if (!movies.length) return null;

  return (
    <section className="mb-8 sm:mb-12 animate-fadeIn">
      <div className="flex items-center justify-between px-4 sm:px-8 mb-3 sm:mb-4">
        <h2 className="text-white text-base sm:text-lg font-bold tracking-wide flex items-center gap-2">
          {title}

        </h2>
        <button
          onClick={onSeeAll}
          className="text-netflix-red text-xs sm:text-sm font-medium hover:text-red-400 transition-colors flex items-center gap-1 group"
        >
          See all
          <svg className="w-3 h-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="relative group/row">
        {/* Left arrow */}
        <button
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className={`absolute left-0 top-0 bottom-8 z-20 w-10 sm:w-14 flex items-center justify-center
            bg-gradient-to-r from-netflix-dark to-transparent
            transition-all duration-300
            ${canScrollLeft ? 'opacity-0 group-hover/row:opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <div className="w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </div>
        </button>

        {/* Movie list */}
        <div
          ref={rowRef}
          onScroll={updateScrollState}
          className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide px-4 sm:px-8 pb-4 pt-2"
        >
          {movies.map((movie, i) => (
            <div
              key={movie.id}
              className="animate-fadeIn"
              style={{ animationDelay: `${Math.min(i * 40, 400)}ms`, animationFillMode: 'both', position: 'static' }}
            >
              <MovieCard movie={movie} onClick={() => onMovieClick(movie)} />
            </div>
          ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className={`absolute right-0 top-0 bottom-8 z-20 w-10 sm:w-14 flex items-center justify-center
            bg-gradient-to-l from-netflix-dark to-transparent
            transition-all duration-300
            ${canScrollRight ? 'opacity-0 group-hover/row:opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
          <div className="w-8 h-8 rounded-full glass flex items-center justify-center hover:bg-white/20 transition-colors">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>
    </section>
  );
}
