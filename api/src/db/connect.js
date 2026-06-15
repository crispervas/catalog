"use strict";

const mongoose = require("mongoose");

/**
 * Connects to MongoDB via Mongoose.
 *
 * Kept separate from the app factory so tests can connect to an in-memory
 * database instead, and so the connection lifecycle is explicit.
 *
 * @param {string} uri - MongoDB connection string.
 * @returns {Promise<typeof mongoose>}
 */
async function connectDb(uri) {
  // Fail fast instead of buffering queries forever if the DB is unreachable.
  mongoose.set("bufferTimeoutMS", 5000);
  await mongoose.connect(uri);
  return mongoose;
}

/**
 * Closes the Mongoose connection (used on shutdown and in tests).
 * @returns {Promise<void>}
 */
async function disconnectDb() {
  await mongoose.disconnect();
}

module.exports = { connectDb, disconnectDb };
