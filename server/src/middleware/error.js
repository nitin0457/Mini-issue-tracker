export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises an error handler by its four arguments
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  let { errors } = err;

  if (err.type === 'entity.parse.failed') {
    message = 'Request body is not valid JSON';
  } else if (err.code === 11000) {
    status = 409;
    message = 'An account with this email already exists';
    errors = { email: message };
  } else if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400;
  }

  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong. Please try again';
  }

  res.status(status).json({ message, ...(errors && { errors }) });
}
