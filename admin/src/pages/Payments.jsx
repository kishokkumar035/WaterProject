
import { useEffect, useState } from "react";
import {
  CreditCard,
  IndianRupee,
  Clock,
  CheckCircle,
  Search,
  RefreshCw,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getAdminPayments,
  createPayment,
  updatePaymentStatus,
} from "../services/api";

const methods = ["CASH", "UPI", "CARD", "BANK_TRANSFER"];
const statuses = ["PENDING", "PAID", "FAILED"];

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-emerald-50 text-emerald-700",
  FAILED: "bg-red-50 text-red-700",
};

const emptyForm = {
  orderId: "",
  amount: "",
  method: "UPI",
  transactionReference: "",
  notes: "",
};

function formatLabel(value) {
  return value.replaceAll("_", " ");
}

function Payments() {
  const [payments, setPayments] = useState([]);
  const [pagination, setPagination] = useState({
    totalPayments: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const page = pagination.currentPage;

  async function loadPayments(
    pageNumber = page,
    status = statusFilter,
    method = methodFilter
  ) {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminPayments(
        pageNumber,
        10,
        status,
        method
      );

      setPayments(result.data.payments || []);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(err.message || "Unable to load payments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments(1, "", "");
  }, []);

  const paidAmount = payments
    .filter((payment) => payment.status === "PAID")
    .reduce((total, payment) => total + payment.amount, 0);

  const pendingAmount = payments
    .filter((payment) => payment.status === "PENDING")
    .reduce((total, payment) => total + payment.amount, 0);

  const paidCount = payments.filter(
    (payment) => payment.status === "PAID"
  ).length;

  function handleStatusFilter(event) {
    const value = event.target.value;
    setStatusFilter(value);
    loadPayments(1, value, methodFilter);
  }

  function handleMethodFilter(event) {
    const value = event.target.value;
    setMethodFilter(value);
    loadPayments(1, statusFilter, value);
  }

  function resetFilters() {
    setStatusFilter("");
    setMethodFilter("");
    loadPayments(1, "", "");
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleCreatePayment(event) {
    event.preventDefault();

    const orderId = Number(form.orderId);
    const amount = Number(form.amount);

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      setError("Enter a valid order ID.");
      return;
    }

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setError("Enter a valid positive whole-number amount.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await createPayment({
        orderId,
        amount,
        method: form.method,
        status: "PENDING",
        transactionReference: form.transactionReference.trim() || null,
        notes: form.notes.trim() || null,
      });

      setModalOpen(false);
      setForm(emptyForm);
      await loadPayments(1, statusFilter, methodFilter);
    } catch (err) {
      setError(err.message || "Unable to create payment record.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusUpdate(payment, newStatus) {
    const confirmed = window.confirm(
      `Mark payment #${payment.id} as ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(payment.id);
      setError("");

      await updatePaymentStatus(payment.id, newStatus);
      await loadPayments(page);
    } catch (err) {
      setError(err.message || "Unable to update payment.");
      await loadPayments(page);
    } finally {
      setUpdatingId(null);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Payments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track payment records and outstanding transactions.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Payment
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CreditCard}
          label="Total Payment Records"
          value={pagination.totalPayments}
        />
        <StatCard
          icon={IndianRupee}
          label="Paid on This Page"
          value={`₹${paidAmount.toLocaleString("en-IN")}`}
        />
        <StatCard
          icon={Clock}
          label="Pending on This Page"
          value={`₹${pendingAmount.toLocaleString("en-IN")}`}
        />
        <StatCard
          icon={CheckCircle}
          label="Paid Transactions on This Page"
          value={paidCount}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">Payment History</h2>
            <p className="mt-1 text-xs text-slate-400">
              Records retrieved from your database
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={handleStatusFilter}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
            >
              <option value="">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={methodFilter}
              onChange={handleMethodFilter}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none"
            >
              <option value="">All Methods</option>
              {methods.map((method) => (
                <option key={method} value={method}>
                  {formatLabel(method)}
                </option>
              ))}
            </select>

            <button
              onClick={resetFilters}
              title="Reset filters"
              className="rounded-xl border border-slate-200 p-3 text-slate-500 hover:bg-slate-50"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-4 py-4">Payment</th>
                <th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Order</th>
                <th className="px-4 py-4">Method</th>
                <th className="px-4 py-4">Amount</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-sm text-slate-400">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-sm text-slate-400">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-4">
                      <p className="font-bold text-slate-800">
                        #{payment.id}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(payment.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {payment.order?.user?.name || "Unknown customer"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {payment.order?.user?.phone ||
                          payment.order?.user?.email ||
                          "No contact"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm font-semibold text-blue-600">
                      #{payment.orderId}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {formatLabel(payment.method)}
                    </td>

                    <td className="px-4 py-4 text-sm font-bold text-slate-800">
                      ₹{payment.amount.toLocaleString("en-IN")}
                    </td>

                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[payment.status] || "bg-slate-100 text-slate-600"}`}>
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {payment.status === "PENDING" ? (
                        <div className="flex gap-2">
                          <button
                            disabled={updatingId === payment.id}
                            onClick={() => handleStatusUpdate(payment, "PAID")}
                            className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            Mark Paid
                          </button>
                          <button
                            disabled={updatingId === payment.id}
                            onClick={() => handleStatusUpdate(payment, "FAILED")}
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            Failed
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No action
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            {pagination.totalPayments} records · Page {page} of {pagination.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => loadPayments(page - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm font-semibold text-slate-600">
              {page}
            </span>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => loadPayments(page + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Record Payment
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Create a payment record for an existing order.
                </p>
              </div>
              <button
                onClick={() => !saving && setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Order ID
                </label>
                <input
                  name="orderId"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.orderId}
                  onChange={handleFormChange}
                  placeholder="Enter existing order ID"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Amount (₹)
                </label>
                <input
                  name="amount"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={form.amount}
                  onChange={handleFormChange}
                  placeholder="Enter amount received or due"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Payment Method
                </label>
                <select
                  name="method"
                  value={form.method}
                  onChange={handleFormChange}
                  className={inputClass}
                >
                  {methods.map((method) => (
                    <option key={method} value={method}>
                      {formatLabel(method)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Transaction Reference (optional)
                </label>
                <input
                  name="transactionReference"
                  maxLength="150"
                  value={form.transactionReference}
                  onChange={handleFormChange}
                  placeholder="UPI reference / receipt number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Notes (optional)
                </label>
                <textarea
                  name="notes"
                  maxLength="500"
                  rows="3"
                  value={form.notes}
                  onChange={handleFormChange}
                  placeholder="Payment details..."
                  className={inputClass}
                />
              </div>

              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                This creates a PENDING payment record. It does not charge a
                customer or verify receipt of money. Mark it as PAID only
                after confirming that payment was received.
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Create Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-extrabold text-slate-900">{value}</p>
    </div>
  );
}

export default Payments;
