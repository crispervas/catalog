/**
 * Toolbar with a search box, a sort selector and the "New product" action.
 */
export default function Toolbar({ search, sort, onSearchChange, onSortChange, onCreate }) {
  return (
    <div className="toolbar">
      <input
        className="input"
        type="search"
        placeholder="Search by name…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <select className="input" value={sort} onChange={(e) => onSortChange(e.target.value)}>
        <option value="-createdAt">Newest</option>
        <option value="createdAt">Oldest</option>
        <option value="price">Price: low to high</option>
        <option value="-price">Price: high to low</option>
        <option value="name">Name: A→Z</option>
        <option value="-name">Name: Z→A</option>
      </select>

      <button className="btn" onClick={onCreate}>
        + New product
      </button>
    </div>
  );
}
