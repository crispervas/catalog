"use strict";

require("dotenv").config();

/**
 * Parses a comma-separated CORS allow-list from an environment variable.
 * @param {string|undefined} value
 * @returns {string[]}
 */
function parseOrigins(value) {
  if (!value) return [];
  return value.split(",").map((o) => o.trim()).filter(Boolean);
}

const env = process.env.NODE_ENV || "development";

/**
 * Centralized, environment-aware configuration. Reading every setting in one
 * place keeps configuration explicit and easy to audit.
 */
const config = {
  env,
  isProduction: env === "production",
  port: Number(process.env.PORT) || 4000,
  apiBase: process.env.API_BASE || "/api",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/catalog",
  // Empty allow-list means "allow any origin" (convenient in development).
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 200,
  },
};

module.exports = config;
