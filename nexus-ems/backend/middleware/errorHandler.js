// Global error handling middleware
module.exports = (err, req, res, next) => {
  // Prevent sending response if already sent
  if (res.headersSent) {
    return next(err);
  }

  // Set default status code
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  
  // If statusCode is still 200, check if error has a status property
  if (statusCode === 200 && err.status) {
    statusCode = err.status;
  }
  
  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    err.message = 'Validation Error: ' + err.message;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    err.message = 'Invalid ID format';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    err.message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    err.message = 'Token expired';
  } else if (err.name === 'MongoServerError' && err.code === 11000) {
    statusCode = 400;
    err.message = 'Duplicate field value entered';
  }
  
  // Set status code
  res.status(statusCode);
  
  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err.name || 'Error', err.message);
    if (err.stack) {
      console.error('Stack:', err.stack);
    }
  } else {
    // In production, log errors but don't expose details
    console.error('Error:', err.message || 'Internal Server Error');
  }
  
  // Send error response
  res.json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      name: err.name 
    })
  });
};
