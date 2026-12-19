import { useEffect, useState } from 'react';

export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Other'];

const today = () => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};
const empty = { title: '', amount: '', category: 'Food', date: today(), note: '' };

export default function ExpenseForm({ editing, onSubmit, onCancel, serverErrors }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Fill the form when an expense is chosen for editing.
  useEffect(() => {
    setErrors({});
    setForm(
      editing
        ? {
            title: editing.title,
            amount: String(editing.amount),
            category: editing.category,
            date: editing.date.slice(0, 10),
            note: editing.note || '',
          }
        : empty
    );
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Enter a title';
    else if (form.title.length > 100) e.title = 'Title must be 100 characters or fewer';
    if (!form.amount || Number(form.amount) <= 0) e.amount = 'Enter an amount greater than 0';
    if (!form.date) e.date = 'Pick a date';
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    const ok = await onSubmit({ ...form, amount: Number(form.amount) });
    setSaving(false);
    if (ok && !editing) setForm({ ...empty, date: today() });
  };

  const err = (name) => errors[name] || serverErrors?.find((s) => s.field === name)?.message;

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>

      <label>
        Title
        <input name="title" value={form.title} onChange={change} placeholder="e.g. Groceries" />
        {err('title') && <span className="field-error">{err('title')}</span>}
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={change} />
          {err('amount') && <span className="field-error">{err('amount')}</span>}
        </label>
        <label>
          Date
          <input name="date" type="date" value={form.date} onChange={change} />
          {err('date') && <span className="field-error">{err('date')}</span>}
        </label>
      </div>

      <label>
        Category
        <select name="category" value={form.category} onChange={change}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {err('category') && <span className="field-error">{err('category')}</span>}
      </label>

      <label>
        Note (optional)
        <textarea name="note" rows="2" value={form.note} onChange={change} maxLength={300} />
      </label>

      <div className="actions">
        <button className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
