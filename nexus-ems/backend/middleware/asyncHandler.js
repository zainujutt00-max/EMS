// Simple async wrapper to forward errors to express error handler
// This prevents unhandled promise rejections from crashing the server
module.exports = fn => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      // Ensure error is properly formatted
      if (!err.status) {
        err.status = err.statusCode || 500;
      }
      next(err);
    });
  };
};
