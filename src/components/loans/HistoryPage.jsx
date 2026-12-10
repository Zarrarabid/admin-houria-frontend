import { useEffect, useState } from 'react';

import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import Spinner from '../Spinner';

import { api, money, day, showError } from './api';

const HEADERS = ['Date', 'Name', 'QID', 'Company', 'Description', 'Type', 'Amount'];

export default function HistoryPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  // 'all' stands in for "everything" because Radix Select items can't use an empty value
  const [type, setType] = useState('loan');

  useEffect(() => {
    api
      .get('/history')
      .then((r) => setRows(r.data))
      .catch(showError)
      .finally(() => setLoading(false));
  }, []);

  const q = search.toLowerCase();
  const shown = rows.filter(
    (r) =>
      (type === 'all' || r.type === type) &&
      [r.qid, r.name, r.company].some((v) => (v || '').toLowerCase().includes(q))
  );
  const total = (t) =>
    shown.filter((r) => r.type === t).reduce((s, r) => s + r.amount, 0);

  return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <Input
          type="text"
          placeholder="Search by QID, name or company"
          className="w-full md:w-1/3"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-full md:w-56" aria-label="Type">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="loan">Money given</SelectItem>
            <SelectItem value="payment">Money collected</SelectItem>
            <SelectItem value="all">Everything</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="mb-4 text-sm font-medium text-gray-700 dark:text-gray-300">
        Given:{' '}
        <span className="text-rose-700 dark:text-rose-400">{money(total('loan'))}</span>
        , collected:{' '}
        <span className="text-emerald-700 dark:text-emerald-400">
          {money(total('payment'))}
        </span>
      </p>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spinner />
          <p className="ml-2 text-gray-700 dark:text-gray-300">Loading data...</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-gray-300 dark:border-gray-600">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                {HEADERS.map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {shown.length === 0 ? (
                <tr>
                  <td
                    colSpan={HEADERS.length}
                    className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                  >
                    No history yet.
                  </td>
                </tr>
              ) : (
                shown.map((r) => (
                  <tr key={r._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {day(r.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {r.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {r.qid}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {r.company}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {r.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          r.type === 'loan'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                        }`}
                      >
                        {r.type === 'loan' ? 'Given' : 'Collected'}
                      </span>
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${
                        r.type === 'loan'
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {money(r.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}