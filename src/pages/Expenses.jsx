import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Fuel, House, Users, Zap, Package, Truck, Utensils, Ellipsis, Plus, Pencil, Trash, Wallet, CalendarDays, Receipt } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import Spinner from '../components/Spinner';

import { expenseApi, money, day, today, showError } from '../components/loans/api';

const ICONS = { Fuel, Rent: House, Salary: Users, Utilities: Zap, Supplies: Package, Transport: Truck, Food: Utensils, Other: Ellipsis };
const CATEGORIES = Object.keys(ICONS);
const CatIcon = ({ name, size = 14 }) => {
  const Icon = ICONS[name] || Ellipsis;
  return <Icon size={size} aria-hidden="true" />;
};

const thisMonth = () => today().slice(0, 7);
const blank = (month) => ({
  date: month === thisMonth() ? today() : `${month}-01`,
  category: CATEGORIES[0],
  description: '',
  amount: '',
});
const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem('token-auth')}` } });
const selectClass =
  'h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:bg-gray-900';

function ExpenseForm({ expense, month, onClose, onSaved }) {
  const [form, setForm] = useState(
    expense
      ? { date: day(expense.date), category: expense.category, description: expense.description, amount: expense.amount }
      : blank(month)
  );
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await (expense
        ? expenseApi.put(`/${expense._id}`, form, auth())
        : expenseApi.post('/', form, auth()));
      toast.success(expense ? 'Expense updated successfully!' : 'Expense added successfully!');
      onSaved(form.date.slice(0, 7));
    } catch (err) {
      showError(err);
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{expense ? 'Edit expense' : 'Add expense'}</DialogTitle>
          <DialogDescription>
            {expense ? 'Make changes to the expense here.' : 'Enter the details of the expense.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit}>
          <div className="grid sm:grid-cols-2 gap-4 px-1 py-4 mb-5 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" required value={form.date} onChange={(e) => set('date', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select id="category" className={selectClass} value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" required placeholder="What was it for?" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="amount">Amount (QAR)</Label>
              <Input id="amount" type="number" required min="0.01" step="0.01" value={form.amount} onChange={(e) => set('amount', e.target.value)} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving...' : expense ? 'Save changes' : 'Add expense'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Expenses() {
  const [month, setMonth] = useState(thisMonth());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await expenseApi.get('/', { params: { month }, ...auth() });
      setItems(res.data || []);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { if (month) load(); }, [month]);

  const remove = async (x) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await expenseApi.delete(`/${x._id}`, auth());
      toast.success('Expense deleted successfully!');
      load();
    } catch (e) {
      showError(e);
    }
  };

  const sum = (list) => list.reduce((s, x) => s + x.amount, 0);
  const days = Object.entries(items.reduce((g, x) => ((g[day(x.date)] ||= []).push(x), g), {}))
    .sort((a, b) => b[0].localeCompare(a[0]));
  const byCat = Object.entries(items.reduce((g, x) => ({ ...g, [x.category]: (g[x.category] || 0) + x.amount }), {}))
    .sort((a, b) => b[1] - a[1]);

  return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300">
      
      <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Expenses
      </h1>
      <p className="text-lg mb-6 text-gray-700 dark:text-gray-300">
        Manage all expenses and view here.
      </p>
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="w-full md:w-1/3">
          <Input type="month" aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
        <Button className="w-full md:w-auto" onClick={() => setForm({})}>
          <Plus size={16} className="mr-1.5" /> Add expense
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-xl bg-primary text-primary-foreground px-5 py-4 mb-6">
        <Wallet size={28} aria-hidden="true" />
        <div>
          <p className="text-sm opacity-80">Spent this month</p>
          <p className="text-2xl font-bold">{money(sum(items))}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spinner />
          <p className="ml-2 text-gray-700 dark:text-gray-300">Loading data...</p>
        </div>
      ) : !days.length ? (
        <div className="flex flex-col items-center gap-2 py-12 text-sm text-gray-500 dark:text-gray-400">
          <Receipt size={36} aria-hidden="true" />
          <p>No expenses in this month yet.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_280px] gap-5 items-start">
          <div className="space-y-4">
            {days.map(([d, list]) => (
              <section key={d} className="rounded-xl border bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
                <header className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 px-4 py-2 font-semibold text-gray-800 dark:text-gray-100">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={16} aria-hidden="true" />
                    {new Date(d).toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}
                  </span>
                  <span>{money(sum(list))}</span>
                </header>
                <ul className="divide-y dark:divide-gray-700">
                  {list.map((x) => (
                    <li key={x._id} className="flex flex-wrap items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">
                        <CatIcon name={x.category} />
                        {x.category}
                      </span>
                      <span className="flex-1 min-w-32">{x.description}</span>
                      <b className="text-gray-900 dark:text-gray-100">{money(x.amount)}</b>
                      <Button variant="ghost" size="icon" aria-label="Edit expense" onClick={() => setForm(x)}>
                        <Pencil size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Delete expense" className="text-red-600 hover:text-red-700" onClick={() => remove(x)}>
                        <Trash size={16} />
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <aside className="rounded-xl border bg-white dark:bg-gray-800 shadow-sm p-4">
            <h2 className="font-bold mb-3 text-gray-900 dark:text-gray-100">By category</h2>
            {byCat.map(([c, v]) => (
              <div key={c} className="mb-3 text-sm text-gray-700 dark:text-gray-300">
                <div className="flex justify-between mb-1">
                  <span className="inline-flex items-center gap-1.5"><CatIcon name={c} />{c}</span>
                  <b>{money(v)}</b>
                </div>
                <progress className="w-full h-1.5 accent-primary" value={v} max={sum(items)} aria-label={c} />
              </div>
            ))}
          </aside>
        </div>
      )}

      {form && (
        <ExpenseForm
          expense={form._id ? form : null}
          month={month}
          onClose={() => setForm(null)}
          onSaved={(savedMonth) => {
            setForm(null);
            if (savedMonth === month) load();
            else setMonth(savedMonth);
          }}
        />
      )}
    </div>
  );
}