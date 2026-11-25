
import { useEffect, useState } from "react";
import {
  Download,
  RefreshCw,
  IndianRupee,
  ShoppingCart,
  CheckCircle,
  CreditCard,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { getSalesReport } from "../services/api";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

function Reports() {
  const [period, setPeriod] = useState("monthly");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReport(selectedPeriod = period) {
    try {
      setLoading(true);
      setError("");

      const result = await getSalesReport(selectedPeriod);
      setReport(result.data);
    } catch (err) {
      setError(err.message || "Unable to load sales report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport("monthly");
  }, []);

  function changePeriod(event) {
    const value = event.target.value;
    setPeriod(value);
    loadReport(value);
  }

  function downloadCSV() {
    if (!report?.report?.length) {
      setError("No report data available to export.");
      return;
    }

    const rows = [
      [
        "Period",
        "Total Orders",
        "Delivered Orders",
        "Order Value",
        "Delivered Order Value",
        "Collected Amount",
        "Paid Transactions",
      ],
      ...report.report.map((item) => [
        item.period,
        item.totalOrders,
        item.deliveredOrders,
        item.orderValue,
        item.deliveredOrderValue,
        item.totalCollected,
        item.paidTransactions,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `canmate-sales-report-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const summary = report?.summary || {};
  const financial = report?.financialOverview || {};
  const chartData = (report?.report || []).map((item) => ({
    ...item,
    label: String(item.period),
  }));

  const paymentMethods = Object.entries(
    report?.paymentMethodBreakdown || {}
  );

  const totalMethodAmount = paymentMethods.reduce(
    (total, [, value]) => total + Number(value.total || 0),
    0
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Sales Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor business performance using your database records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={period}
            onChange={changePeriod}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold outline-none"
          >
            <option value="daily">Daily Report</option>
            <option value="monthly">Monthly Report</option>
          </select>

          <button
            onClick={() => loadReport()}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white p-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            title="Refresh report"
          >
            <RefreshCw size={18} />
          </button>

          <button
            onClick={downloadCSV}
            disabled={loading || !report?.report?.length}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center text-sm text-slate-400">
          Loading sales report...
        </div>
      ) : report ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={ShoppingCart}
              label="Total Orders"
              value={summary.totalOrders || 0}
            />
            <StatCard
              icon={CheckCircle}
              label="Delivered Orders"
              value={summary.deliveredOrders || 0}
            />
            <StatCard
              icon={IndianRupee}
              label="Delivered Order Value"
              value={money(summary.deliveredOrderValue)}
            />
            <StatCard
              icon={CreditCard}
              label="Actually Collected"
              value={money(summary.totalCollected)}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
              <div className="mb-6">
                <h2 className="font-bold text-slate-800">
                  Sales Performance
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Delivered order value by {period === "daily" ? "day" : "month"}
                </p>
              </div>

              {chartData.length ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#E2E8F0"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: "#94A3B8", fontSize: 11 }}
                      />
                      <YAxis
                        tick={{ fill: "#94A3B8", fontSize: 11 }}
                        tickFormatter={(value) => `₹${value}`}
                      />
                      <Tooltip
                        formatter={(value) => money(value)}
                      />
                      <Bar
                        dataKey="deliveredOrderValue"
                        name="Delivered Order Value"
                        fill="#2563EB"
                        radius={[6, 6, 0, 0]}
                      />
                      <Bar
                        dataKey="totalCollected"
                        name="Collected Payments"
                        fill="#10B981"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="py-16 text-center text-sm text-slate-400">
                  No sales data available for this period.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-slate-800">
                Payment Methods
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Paid transactions by payment method
              </p>

              <div className="mt-7 space-y-6">
                {paymentMethods.map(([method, values]) => {
                  const amount = Number(values.total || 0);
                  const percentage = totalMethodAmount
                    ? (amount / totalMethodAmount) * 100
                    : 0;

                  return (
                    <div key={method}>
                      <div className="mb-2 flex justify-between gap-2 text-sm">
                        <span className="font-semibold text-slate-600">
                          {method.replaceAll("_", " ")}
                        </span>
                        <span className="font-bold text-slate-800">
                          {money(amount)}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {values.count || 0} transactions
                      </p>
                    </div>
                  );
                })}

                {paymentMethods.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-400">
                    No payment breakdown available.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <FinancialCard
              label="Total Order Value"
              value={money(financial.totalOrderValue)}
              description="All-time order value"
            />
            <FinancialCard
              label="Total Collected"
              value={money(financial.totalCollectedAllTime)}
              description="All-time paid payments"
            />
            <FinancialCard
              label="Outstanding Balance"
              value={money(financial.outstandingBalance)}
              description="Remaining unpaid order value"
              warning
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-bold text-slate-800">
                Detailed Sales Report
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Period</th>
                    <th className="px-5 py-4">Orders</th>
                    <th className="px-5 py-4">Delivered</th>
                    <th className="px-5 py-4">Order Value</th>
                    <th className="px-5 py-4">Delivered Value</th>
                    <th className="px-5 py-4">Collected</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {chartData.map((item) => (
                    <tr key={item.period} className="text-sm">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {item.period}
                      </td>
                      <td className="px-5 py-4">{item.totalOrders}</td>
                      <td className="px-5 py-4">{item.deliveredOrders}</td>
                      <td className="px-5 py-4">{money(item.orderValue)}</td>
                      <td className="px-5 py-4">{money(item.deliveredOrderValue)}</td>
                      <td className="px-5 py-4 font-bold text-emerald-700">
                        {money(item.totalCollected)}
                      </td>
                    </tr>
                  ))}

                  {!chartData.length && (
                    <tr>
                      <td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-400">
                        No report records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>
              Delivered order value and actual collected payments are
              different figures. Check your payment records before treating
              collected amounts as verified business revenue. The all-time
              financial overview is separate from the selected report period.
            </p>
          </div>
        </>
      ) : null}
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

function FinancialCard({ label, value, description, warning }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-3 text-2xl font-extrabold ${warning ? "text-amber-600" : "text-slate-900"}`}>
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}

export default Reports;
