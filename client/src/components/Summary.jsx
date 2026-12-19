const fmt = (n) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);

  return (
    <section className="panel summary">
      <p className="total-label">Total spent</p>
      <p className="total">{fmt(summary.total)}</p>
      <p className="muted">
        {summary.count} {summary.count === 1 ? 'expense' : 'expenses'}
      </p>

      <ul className="bars">
        {summary.byCategory.map((c) => (
          <li key={c.category}>
            <span>{c.category}</span>
            <span className="bar">
              <span style={{ width: `${(c.total / max) * 100}%` }} />
            </span>
            <span className="bar-value">{fmt(c.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
