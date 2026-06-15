/**
 * Minimal fetch wrapper around the catalog API.
 *
 * Centralizes the base URL, JSON handling and error normalization so the rest
 * of the app deals with plain data and thrown Errors.
 */

const BASE = import.meta.env.VITE_API_BASE || "/api";

/**
 * Performs a JSON request and throws a readable Error on non-2xx responses.
 * The thrown error carries `.errors` (field-level details) when present.
 *
 * @param {string} path - Path appended to the API base (e.g. "/products").
 * @param {object} [options] - fetch options.
 * @returns {Promise<any>} Parsed JSON body (or null for 204 responses).
 */
export async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.errors = data.errors;
    throw error;
  }
  return data;
}
