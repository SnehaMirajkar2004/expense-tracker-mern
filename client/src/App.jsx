import { useCallback, useEffect, useState } from 'react';
import * as api from './services/api.js';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Filters from './components/Filters.jsx';
import Summary from './components/Summary.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [filters, setFilters] = useState({ category: '', month: '' });
  const [sort, setSort] = useState({ sortBy: 'date', order: 'desc' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [serverErrors, setServerErrors] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, sum] = await Promise.all([
        api.getExpenses({ ...filters, ...sort, page, limit: 8 }),
        api.getSummary({ month: filters.month }),
      ]);
      setExpenses(list.data);
      setPagination(list.pagination);
      setSummary(sum.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, page, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1);
  };

  const changeSort = (value) => {
    const [sortBy, order] = value.split('-');
    setSort({ sortBy, order });
    setPage(1);
  };

  // Returns true on success so the form knows whether to reset itself.
  const save = async (data) => {
    setServerErrors([]);
    try {
      if (editing) await api.updateExpense(editing._id, data);
      else await api.createExpense(data);
      setEditing(null);
      await load();
      return true;
    } catch (err) {
      setServerErrors(err.fieldErrors);
      setError(err.message);
      return false;
    }
  };

  const remove = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.deleteExpense(expense._id);
      if (editing?._id === expense._id) setEditing(null);
      // Step back a page if we just deleted the last item on this one.
      if (expenses.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="app">
      <header>
        <h1>Expense Tracker</h1>
        <p className="muted">See where your money goes, one expense at a time.</p>
      </header>

      {error && (
        <div className="banner" role="alert">
          {error}
          <button className="btn small" onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <div className="layout">
        <aside>
          <ExpenseForm
            editing={editing}
            onSubmit={save}
            onCancel={() => setEditing(null)}
            serverErrors={serverErrors}
          />
        </aside>
        <section className="content">
          <Summary summary={summary} />
          <Filters filters={filters} onChange={changeFilters} />
          <ExpenseList
            expenses={expenses}
            loading={loading}
            pagination={pagination}
            sort={sort}
            onSort={changeSort}
            onPage={setPage}
            onEdit={setEditing}
            onDelete={remove}
          />
        </section>
      </div>
    </main>
  );
}
