import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LoansPage from '../components/loans/LoansPage';
import HistoryPage from '../components/loans/HistoryPage';

const tabClass = ({ isActive }) =>
  `px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
    isActive
      ? 'bg-indigo-600 text-white shadow-sm'
      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
  }`;

function LoanListing() {
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300">
      <ToastContainer position="bottom-right" />

      <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Employee Loans
      </h1>
      <p className="text-lg mb-6 text-gray-700 dark:text-gray-300">
        Manage employee loans and view repayment history here.
      </p>

      <nav className="flex flex-wrap items-center gap-2 mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
        <NavLink to="." end className={tabClass}>
          Employees
        </NavLink>
        <NavLink to="history" className={tabClass}>
          History
        </NavLink>
      </nav>

      <main>
        <Routes>
          <Route index element={<LoansPage />} />
          <Route path="history" element={<HistoryPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default LoanListing;