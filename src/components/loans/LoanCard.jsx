import { Pencil, Trash, Settings2, Building2, CalendarDays, Hash } from 'lucide-react';

import { Button } from '../ui/button';
import { BASE, money, day } from './api';

export default function LoanCard({ loan: l, onAction, onEdit, onDelete }) {
  const pending = l.status === 'pending';
  const pct = l.totalLoan ? Math.min(100, Math.round((l.totalPaid / l.totalLoan) * 100)) : 0;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 border-t-4 bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-shadow duration-300 ${
        pending ? 'border-t-amber-500' : 'border-t-emerald-500'
      }`}
    >
      {/* ID photo with name overlay */}
      <a
        href={`${BASE}${l.idPhoto}`}
        target="_blank"
        rel="noreferrer"
        className="relative block h-44 overflow-hidden bg-gray-200 dark:bg-gray-700"
        aria-label={`Open ID card of ${l.name}`}
      >
        <img
          src={`${BASE}${l.idPhoto}`}
          alt={`ID card of ${l.name}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pb-3 pt-10">
          <h3 className="truncate text-lg font-bold text-white">{l.name}</h3>
          <p className="flex items-center gap-1.5 truncate text-sm text-gray-200">
            <Building2 size={14} className="shrink-0" />
            {l.company}
          </p>
        </div>
        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
            pending
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200'
              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-200'
          }`}
        >
          {pending ? 'Pending dues' : 'Dues completed'}
        </span>
      </a>

      <div className="flex flex-1 flex-col p-4">
        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <Hash size={13} />
            QID {l.qid}
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays size={13} />
            Added {day(l.date)}
          </span>
        </div>

        {/* Balance */}
        <div className="mt-4">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Balance due
          </p>
          <p
            className={`text-3xl font-bold tracking-tight ${
              pending
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {money(l.balance)}
          </p>
        </div>

        {/* Repayment progress */}
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Repaid</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{pct}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Repaid"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
          >
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Loaned / repaid summary */}
        <div className="mt-4 grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-center">
          <div className="py-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">Loaned</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {money(l.totalLoan)}
            </p>
          </div>
          <div className="py-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">Repaid</p>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {money(l.totalPaid)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Button className="flex-1" onClick={onAction}>
            <Settings2 size={16} className="mr-2" />
            Manage
          </Button>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${l.name}`}
            className="flex h-10 w-10 items-center justify-center rounded-md text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/30 transition-colors"
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${l.name}`}
            className="flex h-10 w-10 items-center justify-center rounded-md text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 transition-colors"
          >
            <Trash size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}