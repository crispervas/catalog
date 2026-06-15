"use strict";

/**
 * Builds a validation middleware from a Zod schema for a given request part.
 *
 * On success it REPLACES the request part with the parsed (and coerced/stripped)
 * data, so controllers always work with clean, typed input. On failure it
 * responds with 400 and field-level messages.
 *
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against.
 * @param {"body"|"query"|"params"} [part="body"] - Which request part to validate.
 * @returns {Function} Express middleware.
 */
function validate(schema, part = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return res.status(400).json({
        statusCode: 400,
        message: "Validation failed.",
        errors,
      });
    }
    // `req.query` is a getter in Express 5, so store parsed values separately.
    if (part === "query") {
      req.validatedQuery = result.data;
    } else {
      req[part] = result.data;
    }
    next();
  };
}

module.exports = { validate };
