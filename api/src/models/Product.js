"use strict";

const mongoose = require("mongoose");

/**
 * Product schema.
 *
 * Mongoose validation acts as a second line of defense behind the Zod request
 * validation, guaranteeing the database never stores malformed documents even
 * if a write bypasses the HTTP layer.
 */
const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, index: true },
    stock: { type: Number, min: 0, default: 0 },
    imageUrl: { type: String, trim: true, default: "" },
  },
  {
    // Automatically manage createdAt / updatedAt.
    timestamps: true,
    // Expose `id` and drop `__v` when serializing to JSON.
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

// Text index on name to support case-insensitive search efficiently.
productSchema.index({ name: "text" });

module.exports = mongoose.model("Product", productSchema);
