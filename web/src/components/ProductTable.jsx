/**
 * Table of products with edit/delete actions per row.
 */
export default function ProductTable({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return <p className="empty">No products found.</p>;
  }

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Category</th>
          <th className="num">Price</th>
          <th className="num">Stock</th>
          <th className="actions-col">Actions</th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td>
              <div className="cell-name">
                {p.imageUrl ? (
                  <img className="thumb" src={p.imageUrl} alt="" loading="lazy" />
                ) : (
                  <span className="thumb placeholder" />
                )}
                <div>
                  <strong>{p.name}</strong>
                  {p.description && <div className="muted">{p.description}</div>}
                </div>
              </div>
            </td>
            <td>{p.category}</td>
            <td className="num">${p.price.toFixed(2)}</td>
            <td className="num">{p.stock}</td>
            <td className="actions-col">
              <button className="btn small secondary" onClick={() => onEdit(p)}>
                Edit
              </button>
              <button className="btn small danger" onClick={() => onDelete(p)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
