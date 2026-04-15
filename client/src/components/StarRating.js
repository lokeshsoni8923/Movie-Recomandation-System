import { useState } from 'react';
import { ratingService } from '../services/movieService';

const STARS = [1, 2, 3, 4, 5];

export default function StarRating({ movieId, initialRating = 0, onRated }) {
  const [hovered, setHovered]   = useState(0);
  const [selected, setSelected] = useState(initialRating);
  const [loading, setLoading]   = useState(false);
  const [saved, setSaved]       = useState(false);

  const handleRate = async (rating) => {
    if (loading) return;
    setLoading(true);
    setSaved(false);
    try {
      await ratingService.rate(movieId, rating);
      setSelected(rating);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      onRated?.(rating);
    } finally {
      setLoading(false);
    }
  };

  const alreadyRated = initialRating > 0 || selected > 0;

  return (
    <div>
      <div className="flex gap-1" onMouseLeave={() => setHovered(0)}>
        {STARS.map(star => (
          <button
            key={star}
            onClick={() => handleRate(star)}
            onMouseEnter={() => setHovered(star)}
            disabled={loading}
            aria-label={`Rate ${star} stars`}
            className={`text-2xl transition-all duration-150 ${
              star <= (hovered || selected) ? 'text-yellow-400' : 'text-gray-600'
            } hover:scale-125 disabled:cursor-not-allowed`}
          >★</button>
        ))}
      </div>
      <p className="text-xs mt-1.5 h-4 transition-all">
        {saved
          ? <span className="text-green-400">✓ Rating saved!</span>
          : alreadyRated
          ? <span className="text-gray-500">Your rating: {selected}/5 · Click to update</span>
          : <span className="text-gray-600">Click to rate</span>
        }
      </p>
    </div>
  );
}
