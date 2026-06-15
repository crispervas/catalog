"use strict";

const mongoose = require("mongoose");
const Product = require("../models/Product");

/**
 * Product business logic over the Mongoose model.
 *
 * This layer is pure data logic (no HTTP), which makes it straightforward to
 * unit test and reuse. Controllers translate HTTP to these calls.
 */

/** Error used when an id is not a valid Mongo ObjectId or no document matches. */
class NotFoundError extends Error {
  constructor(message = "Product not found.") {
    super(message);
    this.statusCode = 404;
  }
}

/**
 * Lists products with pagination, optional search/category filter and sorting.
 *
 * @param {object} params - Already-validated query parameters.
 * @param {number} params.page
 * @param {number} params.limit
 * @param {string} [params.search] - Case-insensitive match on name.
 * @param {string} [params.category]
 * @param {string} params.sort - e.g. "-createdAt".
 * @returns {Promise<{items: object[], page: number, limit: number, total: number, totalPages: number}>}
 */
async function listProducts({ page, limit, search, category, sort }) {
  const filter = {};
  if (search) filter.name = { $regex: search, $options: "i" };
  if (category) filter.category = category;

  const skip = (page - 1) * limit;

  // Run the page query and the count in parallel for efficiency.
  const [items, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 0,
  };
}

/**
 * Fetches a single product by id.
 * @param {string} id
 * @returns {Promise<object>}
 * @throws {NotFoundError} If the id is invalid or no product matches.
 */
async function getProductById(id) {
  if (!mongoose.isValidObjectId(id)) throw new NotFoundError();
  const product = await Product.findById(id);
  if (!product) throw new NotFoundError();
  return product;
}

/**
 * Creates a product.
 * @param {object} data - Validated product fields.
 * @returns {Promise<object>}
 */
async function createProduct(data) {
  return Product.create(data);
}

/**
 * Updates a product by id.
 * @param {string} id
 * @param {object} data - Validated partial product fields.
 * @returns {Promise<object>}
 * @throws {NotFoundError}
 */
async function updateProduct(id, data) {
  if (!mongoose.isValidObjectId(id)) throw new NotFoundError();
  const product = await Product.findByIdAndUpdate(id, data, {
    new: true, // return the updated document
    runValidators: true, // enforce schema rules on update
  });
  if (!product) throw new NotFoundError();
  return product;
}

/**
 * Deletes a product by id.
 * @param {string} id
 * @returns {Promise<void>}
 * @throws {NotFoundError}
 */
async function deleteProduct(id) {
  if (!mongoose.isValidObjectId(id)) throw new NotFoundError();
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new NotFoundError();
}

module.exports = {
  NotFoundError,
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
