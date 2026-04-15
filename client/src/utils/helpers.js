export const formatGenres = (genres = []) => genres.join(' · ');

export const truncate = (str, maxLen = 120) =>
  str?.length > maxLen ? `${str.slice(0, maxLen)}...` : str;

export const getStrategyLabel = (strategy) => {
  const labels = {
    cold_start:       '🌟 Popular in your genres',
    content_based:    '🎬 Because you watched...',
    collaborative:    '👥 Viewers like you also watched',
    hybrid:           '✨ Recommended For You',
    fallback_trending:'🔥 Trending Now',
  };
  return labels[strategy] || 'Recommended For You';
};
