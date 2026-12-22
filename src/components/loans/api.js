import axios from 'axios';
import { toast } from 'react-toastify';

export const BASE = import.meta.env.VITE_APP_BACKEND_BASE_URL || 'http://localhost:3002';
export const api = axios.create({ baseURL: `${BASE}api/loans` });
export const showError = e => toast.error(e.response?.data?.message || e.message);
export const money = n => `QAR ${Number(n || 0).toLocaleString('en', { minimumFractionDigits: 2 })}`;
export const day = d => d?.slice(0, 10);
export const today = () => new Date().toLocaleDateString('en-CA');
export const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-800';
export const button = 'rounded-lg bg-rose-900 px-4 py-2 font-medium text-white hover:bg-rose-800 disabled:opacity-50';
export const expenseApi = axios.create({ baseURL: `${BASE}api/expenses` });