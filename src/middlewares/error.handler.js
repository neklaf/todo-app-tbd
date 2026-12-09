/**
 * Middleware centralizado para manejo de errores en Express.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.status || err.statusCode || 500;
  const message = statusCode >= 500
    ? 'Internal Server Error'
    : (err.message || 'Bad Request');

  res.status(statusCode).json({
    error: message
  });
};

module.exports = errorHandler;
