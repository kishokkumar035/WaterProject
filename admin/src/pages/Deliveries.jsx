
import { useMemo, useState } from "react";
import { Search, Truck, Clock, CheckCircle, MapPin, User } from "lucide-react";

const deliveryData = [
  { id: "DEL1001", order: "ORD1001", customer: "Arun Kumar", address: "Vallioor", rider: "Manoj", phone: "9876543210", status: "Delivered" },
  { id: "DEL1002", order: "ORD1002", customer: "Ravi Kumar", address: "Tirunelveli", rider: "Kumar", phone: "9876543211", status: "Pending" },
  { id: "DEL1003", order: "ORD1003", customer: "Priya", address: "Nagercoil", rider: "Siva", phone: "9876543212", status: "In Transit" },
  { id: "DEL1004", order: "ORD1004", customer: "Suresh", address: "Vallioor", rider: "Manoj", phone: "9876543213", status: "Delivered" },
  { id: "DEL1005", order: "ORD1005", customer: "Karthik", address: "Tirunelveli", rider: "Unassigned", phone: "9876543214", status: "Pending" },
];

function Deliveries() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredDeliveries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return deliveryData.filter((delivery) => {
      const matchesSearch = [
        delivery.id,
        delivery.order,
        delivery.customer,
        delivery.rider,
        delivery.address,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" || delivery.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const statusStyles = {
    Delivered: "bg-emerald-50 text-emerald-700",
    Pending: "bg-orange-50 text-orange-700",
    "In Transit": "bg-blue-50 text-blue-700",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Deliveries</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage delivery assignments and track order fulfillment.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            title: "Total Deliveries",
            value: deliveryData.length,
            icon: Truck,
            color: "text-blue-600",
          },
          {
            title: "Pending Deliveries",
            value: deliveryData.filter((item) => item.status === "Pending").length,
            icon: Clock,
            color: "text-orange-600",
          },
          {
            title: "Completed Deliveries",
            value: deliveryData.filter((item) => item.status === "Delivered").length,
            icon: CheckCircle,
            color: "text-emerald-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <Icon size={22} className={item.color} />
              <p className="mt-3 text-sm text-slate-500">{item.title}</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{item.value}</h2>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-900">Delivery Schedule</h2>
            <p className="mt-1 text-xs text-slate-400">
              {filteredDeliveries.length} deliveries shown
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search deliveries..."
                className="w-40 bg-transparent text-sm outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Delivery ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Delivery Person</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredDeliveries.map((delivery) => (
                <tr key={delivery.id} className="border-t border-slate-100">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-blue-600">{delivery.id}</p>
                    <p className="mt-1 text-xs text-slate-400">{delivery.order}</p>
                  </td>

                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {delivery.customer}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    <span className="flex items-center gap-2">
                      <MapPin size={15} />
                      {delivery.address}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-600">
                    <span className="flex items-center gap-2">
                      <User size={15} />
                      {delivery.rider}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-slate-500">{delivery.phone}</td>

                  <td className="px-6 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[delivery.status]}`}>
                      {delivery.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredDeliveries.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    No deliveries found.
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

export default Deliveries;
