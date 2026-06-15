/**
 * React Query hooks for products.
 *
 * Encapsulates fetching and mutations so components stay declarative. After any
 * mutation we invalidate the "products" query so lists refetch automatically.
 */

import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { fetchProducts, createProduct, updateProduct, deleteProduct } from "../api/products.js";

/** Root query key for all product list queries. */
const PRODUCTS_KEY = "products";

/**
 * Queries a paginated list of products for the given parameters.
 * `keepPreviousData` keeps the previous page visible while the next loads,
 * avoiding layout flicker during pagination.
 * @param {object} params - { page, limit, search, category, sort }
 */
export function useProductsQuery(params) {
  return useQuery({
    queryKey: [PRODUCTS_KEY, params],
    queryFn: () => fetchProducts(params),
    placeholderData: keepPreviousData,
  });
}

/** Invalidates every product list query (called after mutations). */
function useInvalidateProducts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: [PRODUCTS_KEY] });
}

/** Mutation: create a product. */
export function useCreateProduct() {
  const invalidate = useInvalidateProducts();
  return useMutation({ mutationFn: createProduct, onSuccess: invalidate });
}

/** Mutation: update a product. */
export function useUpdateProduct() {
  const invalidate = useInvalidateProducts();
  return useMutation({
    mutationFn: ({ id, data }) => updateProduct(id, data),
    onSuccess: invalidate,
  });
}

/** Mutation: delete a product. */
export function useDeleteProduct() {
  const invalidate = useInvalidateProducts();
  return useMutation({ mutationFn: deleteProduct, onSuccess: invalidate });
}
