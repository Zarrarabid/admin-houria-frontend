import { useState } from 'react';
import { toast } from 'react-toastify';
import { Trash, Minus, Plus } from 'lucide-react';

import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

import { api, money, day, today, showError } from './api';

const blank = () => ({
  key: crypto.randomUUID?.() || Math.random(),
  date: today(),
  description: '',
  amount: '',
});

const authConfig = () => ({
  headers: { Authorization: `Bearer ${sessionStorage.getItem('token-auth')}` },
});

function Entries({ loan, type, onChange }) {
  const [rows, setRows] = useState([blank()]);
  const [busy, setBusy] = useState(false);

  const edit = (i, k, v) =>
    setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/${loan._id}/transactions`, { type, items: rows }, authConfig());
      setRows([blank()]);
      toast.success(type === 'payment' ? 'Payments saved successfully!' : 'Loan added successfully!');
      await onChange();
    } catch (err) {
      showError(err);
    }
    setBusy(false);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try {
      await api.delete(`/${loan._id}/transactions/${id}`, authConfig());
      toast.success('Entry deleted successfully!');
      await onChange();
    } catch (e) {
      showError(e);
    }
  };

  const entries = loan.transactions.filter((t) => t.type === type).reverse();

  return (
    <>
      <form onSubmit={save} className="space-y-4">
        <div className="space-y-3">
          {rows.map((r, i) => (
            <div
              key={r.key}
              className="grid gap-2 sm:grid-cols-[150px_1fr_130px_40px] items-center"
            >
              <Input
                type="date"
                required
                aria-label="Date"
                value={r.date}
                onChange={(e) => edit(i, 'date', e.target.value)}
              />
              <Input
                required
                placeholder="Description"
                aria-label="Description"
                value={r.description}
                onChange={(e) => edit(i, 'description', e.target.value)}
              />
              <Input
                type="number"
                required
                min="0.01"
                step="0.01"
                placeholder="Amount"
                aria-label="Amount"
                value={r.amount}
                onChange={(e) => edit(i, 'amount', e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                aria-label="Remove row"
                disabled={rows.length === 1}
                className="h-10 w-10 p-0"
                onClick={() => setRows(rows.filter((_, j) => j !== i))}
              >
                <Minus size={16} />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => setRows([...rows, blank()])}
          >
            <Plus size={16} className="mr-1" />
            Add row
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving...' : type === 'payment' ? 'Save payments' : 'Save new loan'}
          </Button>
        </div>
      </form>

      <div className="mt-6">
        <h4 className="mb-2 text-sm font-medium text-gray-900 dark:text-white">
          {type === 'payment' ? 'Payments collected' : 'Loans given'}
        </h4>
        {entries.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
            No entries yet.
          </p>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700 rounded-md border border-gray-200 dark:border-gray-700">
            {entries.map((t) => (
              <li key={t._id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="text-gray-500 dark:text-gray-400">{day(t.date)}</span>
                <span className="flex-1 text-gray-900 dark:text-gray-100">
                  {t.description}
                </span>
                <b className="text-gray-900 dark:text-gray-100">{money(t.amount)}</b>
                {t.description !== 'Initial loan' && (
                  <Trash
                    onClick={() => remove(t._id)}
                    size={18}
                    aria-label="Delete entry"
                    className="cursor-pointer text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export default function ActionModal({ loan, onClose, onChange }) {
  const [tab, setTab] = useState('payment');

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{loan.name}</DialogTitle>
          <DialogDescription>
            Collect payments or add more loan for this employee.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[65vh] overflow-y-auto px-1">
          <div className="rounded-lg shadow-md bg-white dark:bg-gray-800 p-4 mb-4 border text-gray-900 dark:text-white">
            <p className="text-sm ">Employee has to give the company</p>
            <p className="text-3xl font-bold">{money(loan.balance)}</p>
            <p className="text-sm ">
              Loaned {money(loan.totalLoan)}, repaid {money(loan.totalPaid)}
            </p>
          </div>

          <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
            {[
              ['payment', 'Collect payment'],
              ['loan', 'Add more loan'],
            ].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  tab === k
                    ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <Entries key={tab} loan={loan} type={tab} onChange={onChange} />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}