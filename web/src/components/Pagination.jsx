/**
 * Pagination controls: previous/next plus a page indicator.
 */
export default function Pagination({ page, totalPages, onChange }) {
  // Don't render controls when there's nothing to paginate.
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button
        className="btn secondary"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ← Prev
      </button>
      <span className="page-indicator">
        Page {page} of {totalPages}
      </span>
      <button
        className="btn secondary"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}
