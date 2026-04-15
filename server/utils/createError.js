/**
 * Creates an AppError with a custom status code.
 * Usage: throw createError(404, 'Movie not found')
 */
const createError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = { createError };
