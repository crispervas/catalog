"use strict";

/**
 * Wraps an async route handler so any rejected promise is forwarded to Express's
 * error handler, avoiding repetitive try/catch in every controller.
 *
 * @param {Function} fn - async (req, res, next) => {...}
 * @returns {Function} Express middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { asyncHandler };
