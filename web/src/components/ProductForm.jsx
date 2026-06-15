import { useState } from "react";

/** Empty form values for the "create" case. */
const EMPTY = { name: "", description: "", price: "", category: "", stock: "", imageUrl: "" };

/**
 * Modal form to create or edit a product.
 *
 * @param {object|null} product - Existing product to edit, or null to create.
 * @param {(data:object) => Promise<void>} onSubmit - Called with cleaned values.
 * @param {() => void} onClose
 * @param {boolean} submitting - Disables the form while a mutation runs.
 * @param {string} [serverError] - Error message from the API, if any.
 */
export default function ProductForm({ product, onSubmit, onClose, submitting, serverError }) {
  const [values, setValues] = useState(() =>
    product
      ? {
          name: product.name ?? "",
          description: product.description ?? "",
          price: String(product.price ?? ""),
          category: product.category ?? "",
          stock: String(product.stock ?? ""),
          imageUrl: product.imageUrl ?? "",
        }
      : EMPTY
  );

  const setField = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    // Convert numeric fields and drop empty optional strings.
    const payload = {
      name: values.name.trim(),
      price: Number(values.price),
      category: values.category.trim(),
    };
    if (values.description.trim()) payload.description = values.description.trim();
    if (values.stock !== "") payload.stock = Number(values.stock);
    if (values.imageUrl.trim()) payload.imageUrl = values.imageUrl.trim();
    onSubmit(payload);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{product ? "Edit product" : "New product"}</h2>

        <form onSubmit={handleSubmit}>
          <label>Name *</label>
          <input className="input" value={values.name} onChange={setField("name")} required />

          <label>Category *</label>
          <input className="input" value={values.category} onChange={setField("category")} required />

          <div className="row">
            <div>
              <label>Price *</label>
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                value={values.price}
                onChange={setField("price")}
                required
              />
            </div>
            <div>
              <label>Stock</label>
              <input
                className="input"
                type="number"
                min="0"
                step="1"
                value={values.stock}
                onChange={setField("stock")}
              />
            </div>
          </div>

          <label>Image URL</label>
          <input className="input" value={values.imageUrl} onChange={setField("imageUrl")} />

          <label>Description</label>
          <textarea
            className="input"
            rows="3"
            value={values.description}
            onChange={setField("description")}
          />

          {serverError && <p className="form-error">{serverError}</p>}

          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
