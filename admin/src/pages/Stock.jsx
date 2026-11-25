
import { useMemo, useState } from "react";
import { Search, Boxes, AlertTriangle, PackageCheck, Plus } from "lucide-react";

const stockData = [
  { id: "STK001", product: "20L Water Can", category: "Drinking Water", quantity: 150, minimum: 30, unit: "Can", price: 80 },
  { id: "STK002", product: "10L Water Can", category: "Drinking Water", quantity: 90, minimum: 20, unit: "Can", price: 50 },
  { id: "STK003", product: "5L Water Can", category: "Drinking Water", quantity: 12, minimum: 15, unit: "Can", price: 30 },
  { id: "STK004", product: "1L Water Bottle", category: "Bottled Water", quantity: 0, minimum: 50, unit: "Bottle", price: 15 },
];

function Stock() {
  const [search, setSearch] = useState("");

  const filteredStock = useMemo(() => {
    const query = search.trim().toLowerCase();

    return stockData.filter((item) =>
      [item.id, item.product, item.category]
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [search]);

  const totalUnits = stockData.reduce((sum, item) => sum + item.quantity, 0);
  const lowStock = stockData.filter(
    (item) => item.quantity > 0 && item.quantity <= item.minimum
  ).length;
  const outOfStock = stockData.filter((item) => item.quantity === 0).length;

  const getStatus = (item) => {
    if (item.quantity === 0) return "Out of Stock";
    if (item.quantity <= item.minimum) return "Low Stock";
    return "In Stock";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stock Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor inventory and maintain product availability.
          </p>
        </div>

        <button
          type="button"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Stock
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <Boxes size={22} className="text-blue-600" />
          <p className="mt-3 text-sm text-slate-500">Total Stock Units</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">{totalUnits}</h2>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <AlertTriangle size={22} className="text-orange-600" />
          <p className="mt-3 text-sm text-slate-500">Low Stock Products</p>
          <h2 className="mt-1 text-2xl font-bold text-orange-600">{lowStock}</h2>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <PackageCheck size={22} className="text-red-600" />
          <p className="mt-3 text-sm text-slate-500">Out of Stock</p>
          <h2 className="mt-1 text-2xl font-bold text-red-600">{outOfStock}</h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-900">Inventory Overview</h2>
            <p className="mt-1 text-xs text-slate-400">
              {filteredStock.length} products shown
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
            <Search size={17} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search inventory..."
              className="w-48 bg-transparent text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Available Quantity</th>
                <th className="px-6 py-4">Minimum Stock</th>
                <th className="px-6 py-4">Stock Status</th>
                <th className="px-6 py-4">Stock Value</th>
              </tr>
            </thead>

            <tbody>
              {filteredStock.map((item) => {
                const status = getStatus(item);

                return (
                  <tr key={item.id} className="border-t border-slate-100">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{item.product}</p>
                      <p className="mt-1 text-xs text-slate-400">{item.id}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{item.category}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {item.minimum} {item.unit}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        status === "In Stock"
                          ? "bg-emerald-50 text-emerald-700"
                          : status === "Low Stock"
                            ? "bg-orange-50 text-orange-700"
                            : "bg-red-50 text-red-700"
                      }`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      ₹{(item.quantity * item.price).toLocaleString("en-IN")}
                    </td>
                  </tr>
                );
              })}

              {filteredStock.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    No inventory items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Stock;
