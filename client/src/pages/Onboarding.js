import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/movieService';
import Button from '../components/ui/Button';

const ALL_GENRES = ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Thriller', 'Horror', 'Romance', 'Animation', 'Documentary'];

export default function Onboarding() {
  const [selected, setSelected] = useState([]);
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const toggle = (genre) =>
    setSelected(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await authService.updatePreferences(selected);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-netflix-dark flex flex-col items-center justify-center px-6 text-white">
      <h1 className="text-4xl font-bold mb-2 text-center">What do you love watching?</h1>
      <p className="text-gray-400 mb-10 text-center">Pick at least 3 genres to personalize your feed.</p>

      <div className="flex flex-wrap gap-3 justify-center max-w-xl mb-10">
        {ALL_GENRES.map(genre => (
          <button
            key={genre}
            onClick={() => toggle(genre)}
            className={`px-6 py-2.5 rounded-full border text-sm font-medium transition ${
              selected.includes(genre)
                ? 'bg-netflix-red border-netflix-red text-white'
                : 'border-gray-600 text-gray-300 hover:border-white hover:text-white'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={selected.length < 3 || loading}
        className="px-10 py-3 text-base"
      >
        {loading ? 'Saving...' : `Continue with ${selected.length} genre${selected.length !== 1 ? 's' : ''} →`}
      </Button>

      <button onClick={() => navigate('/')} className="mt-4 text-gray-500 text-sm hover:text-gray-300 transition">
        Skip for now
      </button>
    </div>
  );
}
