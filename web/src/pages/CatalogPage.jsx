import { useEffect, useState } from "react";
import {
  useProductsQuery,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "../hooks/useProducts.js";
import Toolbar from "../components/Toolbar.jsx";
import ProductTable from "../components/ProductTable.jsx";
import Pagination from "../components/Pagination.jsx";
import ProductForm from "../components/ProductForm.jsx";

const PAGE_SIZE = 8;

/**
 * Main catalog screen. Owns the UI state (page, search, sort, modal) and wires
 * the React Query hooks to the presentational components.
 */
export default function CatalogPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState(""); // debounced value used in the query
  const [sort, setSort] = useState("-createdAt");
  // modal: null = closed, "create" = new, or a product object = editing.
  const [modal, setModal] = useState(null);

  // Debounce the search box so we don't query on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1); // reset to first page on a new search
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isError, error } = useProductsQuery({
    page,
    limit: PAGE_SIZE,
    search,
    sort,
  });

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();

  const activeMutation = modal === "create" ? createMutation : updateMutation;

  /** Handles both create and edit submissions from the modal form. */
  const handleSubmit = async (values) => {
    try {
      if (modal === "create") {
        await createMutation.mutateAsync(values);
      } else {
        await updateMutation.mutateAsync({ id: modal.id, data: values });
      }
      setModal(null);
    } catch {
      // Error is surfaced via activeMutation.error inside the form.
    }
  };

  /** Asks for confirmation, then deletes. */
  const handleDelete = (product) => {
    if (window.confirm(`Delete "${product.name}"?`)) {
      deleteMutation.mutate(product.id);
    }
  };

  const products = data?.items ?? [];

  return (
    <div className="container">
      <header className="app-header">
        <h1>Product Catalog</h1>
        <p className="muted">Express + MongoDB + React Query · CRUD with pagination</p>
      </header>

      <Toolbar
        search={searchInput}
        sort={sort}
        onSearchChange={setSearchInput}
        onSortChange={(value) => {
          setSort(value);
          setPage(1);
        }}
        onCreate={() => setModal("create")}
      />

      {isLoading && <p className="status">Loading…</p>}
      {isError && <p className="status error">Error: {error.message}</p>}

      {!isLoading && !isError && (
        <>
          <ProductTable products={products} onEdit={setModal} onDelete={handleDelete} />
          <div className="list-footer">
            <span className="muted">{data.total} product(s)</span>
            <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
          </div>
        </>
      )}

      {modal && (
        <ProductForm
          product={modal === "create" ? null : modal}
          onSubmit={handleSubmit}
          onClose={() => setModal(null)}
          submitting={activeMutation.isPending}
          serverError={activeMutation.error?.message}
        />
      )}
    </div>
  );
}
