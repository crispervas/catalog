"use strict";

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const config = require("./config");
const productRoutes = require("./routes/productRoutes");
const { notFound } = require("./middleware/notFound");
const { errorHandler } = require("./middleware/errorHandler");

/**
 * Builds and configures the Express app WITHOUT connecting to the database or
 * listening. Tests import this and supply their own in-memory database.
 *
 * @returns {import('express').Express}
 */
function createApp() {
  const app = express();

  // Security headers.
  app.disable("x-powered-by");
  app.use(helmet());

  // CORS: in production restrict to the configured origins; allow any in dev.
  app.use(
    cors({
      origin(origin, callback) {
        const allow = config.corsOrigins;
        if (!origin || allow.length === 0 || allow.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS."));
      },
    })
  );

  // Bounded JSON body parsing.
  app.use(express.json({ limit: "100kb" }));

  // Per-IP rate limiting on the API surface.
  app.use(
    config.apiBase,
    rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.max,
      standardHeaders: true,
      legacyHeaders: false,
      message: { statusCode: 429, message: "Too many requests, please try again later." },
    })
  );

  // Health check.
  app.get(`${config.apiBase}/health`, (_req, res) => {
    res.status(200).json({ status: "ok", time: new Date().toISOString() });
  });

  // Feature routes.
  app.use(`${config.apiBase}/products`, productRoutes);

  // 404 + centralized error handling (must be last).
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
