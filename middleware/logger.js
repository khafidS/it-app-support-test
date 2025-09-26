const logger = require('../utils/logger');

// Middleware to log incoming requests
const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Capture the original res.json function to log response details
  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - startTime;
    
    logger.info('API Request Completed', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      responseSize: JSON.stringify(data).length,
      userId: req.user ? req.user.id : null
    });
    
    originalJson.call(this, data);
  };
  
  // Log the incoming request
  logger.info('API Request Received', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    body: req.body,
    query: req.query,
    params: req.params
  });
  
  next();
};

// Middleware to log errors
const errorLogger = (err, req, res, next) => {
  logger.error('API Error', {
    method: req.method,
    url: req.originalUrl,
    statusCode: res.statusCode,
    error: err.message,
    stack: err.stack,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  
  next(err);
};

module.exports = {
  requestLogger,
  errorLogger
};