import api from './api';

export const trailerService = {
  getTrailer: (movieId) => api.get(`/movies/${movieId}/trailer`),
};
