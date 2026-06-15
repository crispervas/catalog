"use strict";

/**
 * Application entry point: connect to MongoDB, then start the HTTP server.
 */

const { createApp } = require("./app");
const { connectDb } = require("./db/connect");
const config = require("./config");

async function start() {
  try {
    await connectDb(config.mongoUri);
    // eslint-disable-next-line no-console
    console.log("Connected to MongoDB.");

    const app = createApp();
    app.listen(config.port, () => {
      // eslint-disable-next-line no-console
      console.log(`Catalog API listening on http://localhost:${config.port}${config.apiBase}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to start the server:", err.message);
    process.exit(1);
  }
}

start();
