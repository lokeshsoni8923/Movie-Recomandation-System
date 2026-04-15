import api from './api';

export const authService = {
  register: (data)            => api.post('/auth/register', data),
  login: (data)               => api.post('/auth/login', data),
  logout: ()                  => api.post('/auth/logout'),
  getMe: ()                   => api.get('/auth/me'),
  updatePreferences: (genres) => api.patch('/auth/preferences', { genres }),
  updateProfile: (data)       => api.patch('/auth/profile', data),
  changePassword: (data)      => api.patch('/auth/change-password', data),
  getSessions: ()             => api.get('/auth/sessions'),
  uploadAvatar: (file)        => { const fd = new FormData(); fd.append('avatar', file); return api.post('/auth/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); },
};

export const movieService = {
  getByCategory: (category, limit = 20, offset = 0, type) =>
    api.get('/movies', { params: { category, limit, offset, ...(type && { type }) } }),
  getById: (id)               => api.get(`/movies/${id}`),
  getDetails: (id)            => api.get(`/movies/${id}/details`),
  search: (q, type)           => api.get('/movies/search', { params: { q, ...(type && { type }) } }),
  getCategories: ()           => api.get('/movies/categories'),
};

export const historyService = {
  log: (movieId, watchDurationPct = 0) =>
    api.post('/history', { movieId, watchDurationPct }),
  getAll: () => api.get('/history'),
};

export const ratingService = {
  rate: (movieId, rating)     => api.post('/ratings', { movieId, rating }),
  getAll: ()                  => api.get('/ratings'),
  getMovieRating: (movieId)   => api.get(`/ratings/movie/${movieId}`),
};

export const recommendationService = {
  get: () => api.get(`/recommendations?_t=${Date.now()}`),
};

export const adminService = {
  getAnalytics:  () => api.get('/admin/analytics'),
  syncTmdb:      (pages = 2) => api.post(`/admin/sync-tmdb?pages=${pages}`),
};

export const watchlistService = {
  getAll:    ()         => api.get('/watchlist'),
  add:       (movieId)  => api.post('/watchlist', { movieId }),
  remove:    (movieId)  => api.delete(`/watchlist/${movieId}`),
  getStatus: (movieId)  => api.get(`/watchlist/status/${movieId}`),
};

export const notificationService = {
  getAll:      ()   => api.get('/notifications'),
  markAllRead: ()   => api.patch('/notifications/read-all'),
  markRead:    (id) => api.patch(`/notifications/${id}/read`),
  delete:      (id) => api.delete(`/notifications/${id}`),
};

export const trailerService = {
  getTrailer: (movieId) => api.get(`/movies/${movieId}/trailer`),
};
