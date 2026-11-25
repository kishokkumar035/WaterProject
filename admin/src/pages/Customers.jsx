
import { useEffect, useState } from "react";
import { Search, Users, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { getCustomers } from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalCustomers: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCustomers() {
    setLoading(true);
    setError("");

    try {
      const result = await getCustomers(page, 10, search);
      setCustomers(result.data.customers || []);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(err.message || "Unable to load customers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, [page]);

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    loadCustomersFromSearch();
  }

  async function loadCustomersFromSearch() {
    setLoading(true);
    setError("");

    try {
      const result = await getCustomers(1, 10, search);
      setCustomers(result.data.customers || []);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(err.message || "Customer search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Customer Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View and search registered CanMate customers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Customers
            </p>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={21} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-extrabold text-slate-900">
            {pagination.totalCustomers ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Current Page
          </p>
          <p className="mt-4 text-3xl font-extrabold text-slate-900">
            {page} <span className="text-lg text-slate-400">/ {pagination.totalPages || 1}</span>
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by customer name, email or phone..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setPage(1);
              setTimeout(() => {
                getCustomers(1, 10, "").then((result) => {
                  setCustomers(result.data.customers || []);
                  setPagination(result.data.pagination);
                  setError("");
                }).catch((err) => setError(err.message));
              }, 0);
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Reset
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                <th className="pb-4">Customer</th>
                <th className="pb-4">Phone</th>
                <th className="pb-4">Address</th>
                <th className="pb-4">Orders</th>
                <th className="pb-4">Registered</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-400">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length ? (
                customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-slate-50">
                    <td className="py-4">
                      <p className="font-bold text-slate-800">
                        {customer.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {customer.email}
                      </p>
                    </td>
                    <td className="py-4 text-slate-600">
                      {customer.phone || "—"}
                    </td>
                    <td className="max-w-56 py-4 text-slate-500">
                      {customer.address || "—"}
                    </td>
                    <td className="py-4 font-semibold text-slate-700">
                      {customer._count?.orders ?? 0}
                    </td>
                    <td className="py-4 text-slate-500">
                      {customer.createdAt
                        ? new Date(customer.createdAt).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-400">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            Page {page} of {pagination.totalPages || 1}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-30"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= (pagination.totalPages || 1) || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-30"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Customers;
