
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ShoppingBag,
  Clock,
  CheckCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Package,
} from "lucide-react";

import {
  getAdminOrders,
  updateOrderStatus,
} from "../services/api";

const statuses = [
  "PENDING",
  "CONFIRMED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const nextStatuses = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["OUT_FOR_DELIVERY", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  OUT_FOR_DELIVERY: "bg-violet-50 text-violet-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

function formatStatus(status) {
  return status.replaceAll("_", " ");
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    totalOrders: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const page = pagination.currentPage;

  async function loadOrders(
    pageNumber = page,
    selectedStatus = statusFilter,
    searchTerm = search
  ) {
    try {
      setLoading(true);
      setError("");

      const result = await getAdminOrders(
        pageNumber,
        10,
        selectedStatus,
        searchTerm
      );

      setOrders(result.data.orders || []);
      setPagination(result.data.pagination);
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(1, "", "");
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPagination((current) => ({
      ...current,
      currentPage: 1,
    }));
    loadOrders(1, statusFilter, searchInput.trim());
  }

  function handleStatusFilter(event) {
    const value = event.target.value;
    setStatusFilter(value);
    setPagination((current) => ({
      ...current,
      currentPage: 1,
    }));
    loadOrders(1, value, search);
  }

  function handleReset() {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setPagination((current) => ({
      ...current,
      currentPage: 1,
    }));
    loadOrders(1, "", "");
  }

  async function changeStatus(order, newStatus) {
    const confirmed = window.confirm(
      `Change order #${order.id} from ${formatStatus(order.status)} to ${formatStatus(newStatus)}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(order.id);
      setError("");

      await updateOrderStatus(order.id, newStatus);

      if (selectedOrder?.id === order.id) {
        setSelectedOrder((current) => ({
          ...current,
          status: newStatus,
        }));
      }

      await loadOrders(page);
    } catch (err) {
      setError(err.message || "Unable to update order status.");
      await loadOrders(page);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalValue = orders.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  const pendingCount = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Orders Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor customer orders and manage their delivery progress.
        </p>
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
          icon={ShoppingBag}
          label="Total Orders"
          value={pagination.totalOrders}
        />
        <StatCard
          icon={Clock}
          label="Pending on This Page"
          value={pendingCount}
        />
        <StatCard
          icon={CheckCircle}
          label="Delivered on This Page"
          value={deliveredCount}
        />
        <StatCard
          icon={ShoppingBag}
          label="Value on This Page"
          value={`₹${totalValue.toLocaleString("en-IN")}`}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-bold text-slate-800">All Orders</h2>

          <div className="flex flex-col gap-2 sm:flex-row">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                <Search size={17} className="text-slate-400" />
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Order ID, customer, email..."
                  className="w-full py-2.5 text-sm outline-none sm:w-52"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
              >
                Search
              </button>
            </form>

            <select
              value={statusFilter}
              onChange={handleStatusFilter}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none"
            >
              <option value="">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}
            </select>

            <button
              onClick={handleReset}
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
                <th className="px-4 py-4">Order</th>
                <th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Products</th>
                <th className="px-4 py-4">Amount</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-right">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-sm text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-sm text-slate-400">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50/70">
                    <td className="px-4 py-4">
                      <p className="font-bold text-slate-800">
                        #{order.id}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {order.user?.name || "Unknown customer"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {order.user?.phone || order.user?.email || "No contact"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {order.items?.length || 0} item(s)
                    </td>

                    <td className="px-4 py-4 text-sm font-bold text-slate-800">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </td>

                    <td className="px-4 py-4">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[order.status] || "bg-slate-100 text-slate-600"}`}>
                        {formatStatus(order.status)}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="View order details"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            {pagination.totalOrders} total orders · Page {page} of {pagination.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => loadOrders(page - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm font-semibold text-slate-600">
              {page}
            </span>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => loadOrders(page + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Order #{selectedOrder.id}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {new Date(selectedOrder.createdAt).toLocaleString("en-IN")}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-400">
                  Customer
                </p>
                <p className="mt-2 font-bold text-slate-800">
                  {selectedOrder.user?.name || "Unknown customer"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedOrder.user?.email || "No email"}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedOrder.user?.phone || "No phone"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400">
                  <MapPin size={14} /> Delivery Address
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  {selectedOrder.deliveryAddress}
                </p>
              </div>
            </div>

            <h3 className="mb-3 mt-6 font-bold text-slate-800">
              Ordered Products
            </h3>

            <div className="space-y-3">
              {selectedOrder.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-3">
                    <Package size={20} className="text-blue-600" />
                    <div>
                      <p className="font-semibold text-slate-800">
                        {item.product?.name || "Product"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.quantity} × ₹{item.unitPrice}
                      </p>
                    </div>
                  </div>
                  <p className="font-bold text-slate-800">
                    ₹{item.lineTotal.toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between border-t border-slate-100 pt-4">
              <span className="font-bold text-slate-700">Order Total</span>
              <span className="text-lg font-extrabold text-blue-700">
                ₹{selectedOrder.totalAmount.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-6">
              <p className="mb-2 text-sm font-bold text-slate-700">
                Update Order Status
              </p>

              <div className="flex flex-wrap gap-2">
                {(nextStatuses[selectedOrder.status] || []).map((status) => (
                  <button
                    key={status}
                    disabled={updatingId === selectedOrder.id}
                    onClick={() => changeStatus(selectedOrder, status)}
                    className={`rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:opacity-50 ${
                      status === "CANCELLED"
                        ? "bg-red-50 text-red-700 hover:bg-red-100"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {updatingId === selectedOrder.id
                      ? "Updating..."
                      : formatStatus(status)}
                  </button>
                ))}

                {nextStatuses[selectedOrder.status]?.length === 0 && (
                  <p className="text-sm text-slate-400">
                    This order has reached its final status.
                  </p>
                )}
              </div>
            </div>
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
      <p className="mt-4 text-2xl font-extrabold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default Orders;
