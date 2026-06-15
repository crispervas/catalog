"use strict";

const express = require("express");
const controller = require("../controllers/productController");
const { validate } = require("../middleware/validate");
const {
  createProductSchema,
  updateProductSchema,
  listQuerySchema,
} = require("../schemas/productSchemas");

/**
 * Product routes. Validation middleware runs before each controller so handlers
 * always receive clean input.
 */
const router = express.Router();

router.get("/", validate(listQuerySchema, "query"), controller.list);
router.get("/:id", controller.getOne);
router.post("/", validate(createProductSchema), controller.create);
router.put("/:id", validate(updateProductSchema), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;
