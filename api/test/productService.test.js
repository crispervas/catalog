"use strict";

const { MongoMemoryServer } = require("mongodb-memory-server");
const { connectDb, disconnectDb } = require("../src/db/connect");
const Product = require("../src/models/Product");
const service = require("../src/services/productService");

let mongo;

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

/** Inserts `n` products with predictable names/prices for assertions. */
async function seed(n) {
  const docs = Array.from({ length: n }, (_, i) => ({
    name: `Product ${String(i + 1).padStart(2, "0")}`,
    price: (i + 1) * 10,
    category: i % 2 === 0 ? "A" : "B",
    stock: i,
  }));
  await Product.insertMany(docs);
}

describe("productService", () => {
  test("creates and reads a product", async () => {
    const created = await service.createProduct({ name: "Widget", price: 5, category: "Tools" });
    const found = await service.getProductById(created.id);
    expect(found.name).toBe("Widget");
    expect(found.price).toBe(5);
  });

  test("paginates results with metadata", async () => {
    await seed(25);
    const page1 = await service.listProducts({ page: 1, limit: 10, sort: "name" });
    expect(page1.items).toHaveLength(10);
    expect(page1.total).toBe(25);
    expect(page1.totalPages).toBe(3);
    expect(page1.items[0].name).toBe("Product 01");

    const page3 = await service.listProducts({ page: 3, limit: 10, sort: "name" });
    expect(page3.items).toHaveLength(5);
  });

  test("filters by category and searches by name", async () => {
    await seed(10);
    const catA = await service.listProducts({ page: 1, limit: 100, category: "A", sort: "name" });
    expect(catA.total).toBe(5);

    const search = await service.listProducts({ page: 1, limit: 100, search: "Product 0", sort: "name" });
    expect(search.total).toBe(9); // "Product 01".."Product 09"
  });

  test("sorts by price descending", async () => {
    await seed(3);
    const res = await service.listProducts({ page: 1, limit: 10, sort: "-price" });
    expect(res.items[0].price).toBe(30);
    expect(res.items[2].price).toBe(10);
  });

  test("updates a product", async () => {
    const created = await service.createProduct({ name: "Old", price: 1, category: "X" });
    const updated = await service.updateProduct(created.id, { name: "New", price: 2 });
    expect(updated.name).toBe("New");
    expect(updated.price).toBe(2);
  });

  test("deletes a product", async () => {
    const created = await service.createProduct({ name: "Temp", price: 1, category: "X" });
    await service.deleteProduct(created.id);
    await expect(service.getProductById(created.id)).rejects.toThrow();
  });

  test("throws NotFoundError for invalid or missing ids", async () => {
    await expect(service.getProductById("not-an-id")).rejects.toThrow(service.NotFoundError);
    await expect(service.getProductById("507f1f77bcf86cd799439011")).rejects.toThrow(service.NotFoundError);
  });
});
