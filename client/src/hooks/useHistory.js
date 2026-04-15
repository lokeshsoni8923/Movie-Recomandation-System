import { useState, useCallback } from 'react';
import { historyService } from '../services/movieService';

export const useHistory = () => {
  const [logging, setLogging] = useState(false);

  const logWatch = useCallback(async (movieId, watchDurationPct = 0) => {
    if (logging) return;
    setLogging(true);
    try {
      await historyService.log(movieId, watchDurationPct);
    } catch {
      // Silent fail — history logging should never break UX
    } finally {
      setLogging(false);
    }
  }, [logging]);

  return { logWatch };
};
