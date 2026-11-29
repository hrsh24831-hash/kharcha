// Global 404 handler for undefined routes
function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

// Global 4-parameter error handling middleware
function errorHandler(err, req, res, next) {
  // Always log the full stack trace on the server console for debugging
  console.error('SERVER ERROR LOG:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Map common PostgreSQL error codes to friendly HTTP status codes
  if (err.code === '23505') {
    // Unique violation (e.g. duplicate email or idempotency key)
    statusCode = 409;
    message = 'Duplicate entry: A record with these details already exists.';
  } else if (err.code === '23503') {
    // Foreign key violation (e.g. invalid category_id or user_id)
    statusCode = 400;
    message = 'Invalid reference: The referenced category or user does not exist.';
  } else if (err.code === '22P02') {
    // Invalid text representation (e.g. passing "abc" into an integer column)
    statusCode = 400;
    message = 'Invalid input format: Expected a valid number or ID.';
  }

  // If it is an unexpected crash (500), hide the internal details from the client
  if (statusCode === 500) {
    message = 'An unexpected internal server error occurred. Please try again later.';
  }

  // Consistent response format across the entire application
  res.status(statusCode).json({
    success: false,
    message: message
  });
}

export { notFoundHandler, errorHandler };
