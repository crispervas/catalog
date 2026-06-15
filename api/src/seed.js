"use strict";

/**
 * Seed script: populates the database with sample products.
 * Run with `npm run seed`. Safe to re-run: it clears the collection first.
 */

const { connectDb, disconnectDb } = require("./db/connect");
const Product = require("./models/Product");
const config = require("./config");

/** A small, varied set of sample products across a few categories. */
const sampleProducts = [
  { name: "Aurora Wireless Headphones", description: "Over-ear ANC headphones with 30h battery.", price: 199.99, category: "Audio", stock: 42, imageUrl: "https://picsum.photos/seed/headphones/400" },
  { name: "Nimbus Mechanical Keyboard", description: "Hot-swappable 75% keyboard with RGB.", price: 129.0, category: "Peripherals", stock: 30, imageUrl: "https://picsum.photos/seed/keyboard/400" },
  { name: "Pulse Smartwatch", description: "Fitness tracking and notifications.", price: 149.5, category: "Wearables", stock: 18, imageUrl: "https://picsum.photos/seed/watch/400" },
  { name: "Lumen Desk Lamp", description: "Adjustable LED lamp with USB-C charging.", price: 39.9, category: "Home", stock: 75, imageUrl: "https://picsum.photos/seed/lamp/400" },
  { name: "Vertex 4K Monitor", description: "27-inch IPS display, 144Hz.", price: 329.0, category: "Displays", stock: 12, imageUrl: "https://picsum.photos/seed/monitor/400" },
  { name: "Cobalt USB-C Hub", description: "7-in-1 hub with HDMI and SD reader.", price: 49.99, category: "Peripherals", stock: 60, imageUrl: "https://picsum.photos/seed/hub/400" },
  { name: "Echo Bluetooth Speaker", description: "Portable waterproof speaker.", price: 79.0, category: "Audio", stock: 25, imageUrl: "https://picsum.photos/seed/speaker/400" },
  { name: "Glide Ergonomic Mouse", description: "Vertical mouse for wrist comfort.", price: 34.5, category: "Peripherals", stock: 50, imageUrl: "https://picsum.photos/seed/mouse/400" },
  { name: "Terra Standing Desk", description: "Electric height-adjustable desk.", price: 459.0, category: "Home", stock: 8, imageUrl: "https://picsum.photos/seed/desk/400" },
  { name: "Flux Power Bank", description: "20,000mAh fast-charge battery.", price: 45.0, category: "Accessories", stock: 90, imageUrl: "https://picsum.photos/seed/powerbank/400" },
  { name: "Orbit Webcam 1080p", description: "Full HD webcam with privacy shutter.", price: 59.99, category: "Peripherals", stock: 33, imageUrl: "https://picsum.photos/seed/webcam/400" },
  { name: "Slate Tablet Stand", description: "Aluminum foldable stand.", price: 24.99, category: "Accessories", stock: 120, imageUrl: "https://picsum.photos/seed/stand/400" },
];

async function seed() {
  await connectDb(config.mongoUri);
  await Product.deleteMany({});
  await Product.insertMany(sampleProducts);
  // eslint-disable-next-line no-console
  console.log(`Seeded ${sampleProducts.length} products.`);
  await disconnectDb();
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", err.message);
  process.exit(1);
});
