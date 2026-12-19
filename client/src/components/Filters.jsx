import { CATEGORIES } from './ExpenseForm.jsx';

export default function Filters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div className="panel filters">
      <label>
        Category
        <select value={filters.category} onChange={set('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Month
        <input type="month" value={filters.month} onChange={set('month')} />
      </label>
      {(filters.category || filters.month) && (
        <button className="btn" onClick={() => onChange({ category: '', month: '' })}>
          Clear filters
        </button>
      )}
    </div>
  );
}
