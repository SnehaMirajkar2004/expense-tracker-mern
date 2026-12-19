const fmt = (n) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function ExpenseList({ expenses, loading, pagination, onPage, onEdit, onDelete }) {
  if (loading) return <div className="panel state">Loading expenses…</div>;

  if (!expenses.length) {
    return (
      <div className="panel state">
        No expenses here yet. Add one using the form, or clear your filters.
      </div>
    );
  }

  return (
    <div className="panel">
      <ul className="list">
        {expenses.map((e) => (
          <li key={e._id}>
            <div className="item-main">
              <strong>{e.title}</strong>
              <span className="muted">
                {e.category} · {fmtDate(e.date)}
                {e.note ? ` · ${e.note}` : ''}
              </span>
            </div>
            <span className="amount">{fmt(e.amount)}</span>
            <div className="item-actions">
              <button className="btn small" onClick={() => onEdit(e)}>Edit</button>
              <button className="btn small danger" onClick={() => onDelete(e)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      {pagination.pages > 1 && (
        <div className="pager">
          <button className="btn small" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>
            Previous
          </button>
          <span className="muted">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            className="btn small"
            disabled={pagination.page >= pagination.pages}
            onClick={() => onPage(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
