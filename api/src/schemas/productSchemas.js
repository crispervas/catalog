"use strict";

const { z } = require("zod");

/**
 * Zod schemas for validating product-related requests at the API boundary.
 * Unknown fields are stripped, so clients cannot inject unexpected data.
 */

/** Allowed sort values map to MongoDB sort expressions. */
const SORT_VALUES = ["price", "-price", "name", "-name", "createdAt", "-createdAt"];

/** Optional URL field that also accepts an empty string. */
const optionalUrl = z
  .string()
  .trim()
  .url("imageUrl must be a valid URL.")
  .or(z.literal(""))
  .optional();

/** Body schema for creating a product. */
const createProductSchema = z.object({
  name: z.string().trim().min(1, "name is required.").max(200),
  description: z.string().trim().max(2000).optional(),
  price: z.coerce.number().min(0, "price must be >= 0."),
  category: z.string().trim().min(1, "category is required."),
  stock: z.coerce.number().int("stock must be an integer.").min(0).optional(),
  imageUrl: optionalUrl,
});

/** Body schema for updating a product: all fields optional, at least one required. */
const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

/** Query schema for the paginated list endpoint, with sane defaults and caps. */
const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  sort: z.enum(SORT_VALUES).default("-createdAt"),
});

module.exports = {
  SORT_VALUES,
  createProductSchema,
  updateProductSchema,
  listQuerySchema,
};
