"use strict";

const { asyncHandler } = require("../middleware/asyncHandler");
const productService = require("../services/productService");

/**
 * HTTP controllers for products. Each one translates the request into a service
 * call and shapes the response; all business logic lives in the service.
 */

/** GET /products — paginated list (query already validated into req.validatedQuery). */
const list = asyncHandler(async (req, res) => {
  const result = await productService.listProducts(req.validatedQuery);
  res.status(200).json(result);
});

/** GET /products/:id */
const getOne = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  res.status(200).json(product);
});

/** POST /products */
const create = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json(product);
});

/** PUT /products/:id */
const update = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  res.status(200).json(product);
});

/** DELETE /products/:id */
const remove = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  res.status(204).send();
});

module.exports = { list, getOne, create, update, remove };
