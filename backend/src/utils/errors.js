// Custom Application Error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // Marks errors created by our application logic
  }
}

// Wrapper function to eliminate try/catch blocks in controllers.
// It catches any rejected promises and forwards the error to next()
function asyncHandler(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch(next);
  };
}

export { AppError, asyncHandler };
