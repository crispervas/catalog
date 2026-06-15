"use strict";

/**
 * 404 handler for unmatched routes; returns a consistent JSON body.
 */
function notFound(req, res) {
  res.status(404).json({
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { notFound };
