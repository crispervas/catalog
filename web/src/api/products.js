/**
 * Product API calls. Thin functions mapping to the REST endpoints.
 */

import { request } from "./client.js";

/**
 * Fetches a paginated list of products.
 * @param {{page:number, limit:number, search?:string, category?:string, sort?:string}} params
 * @returns {Promise<{items:object[], page:number, limit:number, total:number, totalPages:number}>}
 */
export function fetchProducts(params) {
  const query = new URLSearchParams();
  query.set("page", params.page);
  query.set("limit", params.limit);
  if (params.search) query.set("search", params.search);
  if (params.category) query.set("category", params.category);
  if (params.sort) query.set("sort", params.sort);
  return request(`/products?${query.toString()}`);
}

/** Creates a product. */
export function createProduct(data) {
  return request("/products", { method: "POST", body: JSON.stringify(data) });
}

/** Updates a product by id. */
export function updateProduct(id, data) {
  return request(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

/** Deletes a product by id. */
export function deleteProduct(id) {
  return request(`/products/${id}`, { method: "DELETE" });
}
