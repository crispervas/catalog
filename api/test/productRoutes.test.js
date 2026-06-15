"use strict";

const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { connectDb, disconnectDb } = require("../src/db/connect");
const Product = require("../src/models/Product");
const { createApp } = require("../src/app");

let mongo;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDb(mongo.getUri());
});

afterEach(async () => {
  await Product.deleteMany({});
});

afterAll(async () => {
  await disconnectDb();
  await mongo.stop();
});

const validProduct = { name: "Test Item", price: 12.5, category: "Demo", stock: 3 };

describe("Product API", () => {
  test("GET /api/health returns ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  test("POST /api/products creates a product", async () => {
    const res = await request(app).post("/api/products").send(validProduct);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: "Test Item", price: 12.5 });
    expect(res.body).toHaveProperty("id");
  });

  test("POST /api/products rejects invalid input with 400 + field errors", async () => {
    const res = await request(app).post("/api/products").send({ price: -5 });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation failed.");
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(["name", "price", "category"]));
  });

  test("GET /api/products returns paginated metadata", async () => {
    await Product.insertMany(
      Array.from({ length: 15 }, (_, i) => ({ name: `P${i}`, price: i + 1, category: "C" }))
    );
    const res = await request(app).get("/api/products?page=2&limit=10");
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(5);
    expect(res.body).toMatchObject({ page: 2, limit: 10, total: 15, totalPages: 2 });
  });

  test("GET /api/products caps the limit at 100", async () => {
    const res = await request(app).get("/api/products?limit=9999");
    expect(res.status).toBe(400); // exceeds max -> validation error
  });

  test("GET /api/products/:id returns 404 for unknown id", async () => {
    const res = await request(app).get("/api/products/507f1f77bcf86cd799439011");
    expect(res.status).toBe(404);
  });

  test("PUT /api/products/:id updates a product", async () => {
    const created = await Product.create(validProduct);
    const res = await request(app).put(`/api/products/${created.id}`).send({ price: 99 });
    expect(res.status).toBe(200);
    expect(res.body.price).toBe(99);
  });

  test("DELETE /api/products/:id removes a product", async () => {
    const created = await Product.create(validProduct);
    const res = await request(app).delete(`/api/products/${created.id}`);
    expect(res.status).toBe(204);
    expect(await Product.countDocuments()).toBe(0);
  });

  test("unknown route returns 404 JSON", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body.statusCode).toBe(404);
  });
});
