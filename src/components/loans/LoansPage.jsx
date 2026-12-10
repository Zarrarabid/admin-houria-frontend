import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { Pencil, Trash, Settings2 } from 'lucide-react';

import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import Spinner from '../Spinner';

import { api, BASE, money, day, today, showError } from './api';
import ActionModal from './ActionModal';
import LoanCard from './LoanCard';

const LOANS_PER_PAGE = 9;

function LoanForm({ loan, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const initial = loan?.transactions.find(
    (t) => t.type === 'loan' && t.description === 'Initial loan'
  );

  const submit = async (e) => {
    e.preventDefault();
    const token = sessionStorage.getItem('token-auth');
    const config = { headers: { Authorization: `Bearer ${token}` } };
    setBusy(true);
    try {
      const data = new FormData(e.target);
      await (loan ? api.put(`/${loan._id}`, data, config) : api.post('/', data, config));
      toast.success(loan ? 'Employee updated successfully!' : 'Employee added successfully!');
      onSaved();
    } catch (err) {
      showError(err);
      setBusy(false);
    }
  };

  const field = (label, name, props) => (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} required {...props} />
    </div>
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{loan ? 'Edit employee' : 'Add employee'}</DialogTitle>
          <DialogDescription>
            {loan
              ? 'Make changes to the employee details here.'
              : 'Enter the details for the new employee.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit}>
          <div className="grid sm:grid-cols-2 gap-4 px-1 py-4 mb-5 max-h-[60vh] overflow-y-auto">
            <div className="sm:col-span-2">
              {field('ID card photo', 'idPhoto', {
                type: 'file',
                accept: 'image/jpeg,image/png,image/webp',
                required: !loan,
              })}
            </div>
            {field('QID', 'qid', { defaultValue: loan?.qid, inputMode: 'numeric' })}
            {field('Name', 'name', { defaultValue: loan?.name })}
            {field('Company name', 'company', { defaultValue: loan?.company })}
            {field('Date', 'date', {
              type: 'date',
              defaultValue: day(loan?.date) || today(),
            })}
            <div className="sm:col-span-2">
              {field('Loan amount (QAR)', 'amount', {
                type: 'number',
                min: '0.01',
                step: '0.01',
                defaultValue: initial?.amount,
              })}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving...' : loan ? 'Save changes' : 'Add employee'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function LoansPage() {
  const token = sessionStorage.getItem('token-auth');

  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalLoans, setTotalLoans] = useState(0);
  const [form, setForm] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const totalPages = Math.ceil(totalLoans / LOANS_PER_PAGE);

  // silent = refresh in the background without replacing the cards with the spinner
  const fetchLoans = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/', {
        params: {
          page: currentPage,
          limit: LOANS_PER_PAGE,
          search,
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res?.status === 200) {
        console.log("res.data", res.data)
        setLoans(res.data || []);
        setTotalLoans(res.data?.totalItems || 0);
      }
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  // Refetch when the page or search changes (search is debounced)
  useEffect(() => {
    const t = setTimeout(() => fetchLoans(), 300);
    return () => clearTimeout(t);
  }, [currentPage, search]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const remove = async (l) => {
    if (!window.confirm(`Delete ${l.name} and all their loan history?`)) return;
    try {
      await api.delete(`/${l._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Employee deleted successfully!');
      // If that was the last card on this page, step back a page
      if (loans.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1);
      } else {
        fetchLoans();
      }
    } catch (e) {
      showError(e);
    }
  };

  const active = loans.find((l) => l._id === activeId);

  return (
    <>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex w-full md:w-1/3 space-x-2">
          <Input
            type="text"
            placeholder="Search by QID, name or company"
            className="flex-grow"
            value={search}
            onChange={handleSearchChange}
          />
        </div>
        <Button className="w-full md:w-auto" onClick={() => setForm({})}>
          Add employee
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spinner />
          <p className="ml-2 text-gray-700 dark:text-gray-300">Loading data...</p>
        </div>
      ) : !loans.length ? (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-12">
          No records found. Add an employee to start.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loans.map((l) => (
            <LoanCard
              key={l._id}
              loan={l}
              onAction={() => setActiveId(l._id)}
              onEdit={() => setForm(l)}
              onDelete={() => remove(l)}
            />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center pt-6">
          <Button
            variant="outline"
            onClick={goToPreviousPage}
            disabled={currentPage === 1 || loading}
          >
            Previous
          </Button>
          <span className="text-gray-700 dark:text-gray-300">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={goToNextPage}
            disabled={currentPage === totalPages || loading}
          >
            Next
          </Button>
        </div>
      )}

      {form && (
        <LoanForm
          loan={form._id ? form : null}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            fetchLoans();
          }}
        />
      )}
      {active && (
        <ActionModal
          loan={active}
          onClose={() => setActiveId(null)}
          onChange={() => fetchLoans(true)}
        />
      )}
    </>
  );
}