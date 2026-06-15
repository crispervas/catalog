"use strict";

/**
 * Central error handler. Produces consistent JSON error responses and keeps
 * stack traces out of client responses (they are logged server-side instead).
 */
function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;

  // eslint-disable-next-line no-console
  console.error(`[error] ${statusCode} - ${err.message}`);
  if (statusCode >= 500 && process.env.NODE_ENV !== "production" && err.stack) {
    // eslint-disable-next-line no-console
    console.error(err.stack);
  }

  const message =
    statusCode >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error."
      : err.message || "Internal server error.";

  const body = { statusCode, message };
  if (err.errors) body.errors = err.errors;
  res.status(statusCode).json(body);
}

module.exports = { errorHandler };
