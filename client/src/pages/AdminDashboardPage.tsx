import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import {
  BarChart3,
  UtensilsCrossed,
  ShoppingBag,
  Calendar,
  Download,
  Plus,
  Pencil,
  Trash2,
  Users,
  DollarSign,
  TrendingUp,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  apiFetch,
  type MenuItemDTO,
  type OrderDTO,
  type PaginationMetaDTO,
  type ReservationDTO,
} from "../lib/api";
import {
  formatCurrency,
  formatCurrencyExact,
  formatDateReadable,
  formatTimeAgo,
} from "../lib/format";
import { StatusBadge } from "../components/StatusBadge";

interface AnalyticsPayload {
  summary: {
    totalRevenueCents: number;
    totalOrders: number;
    avgOrderCents: number;
    customerCount: number;
    activeReservations: number;
    menuCount: number;
  };
  topDishes: { name: string; quantity: number; revenueCents: number }[];
  categoryBreakdown: { category: string; revenueCents: number }[];
  dailyRevenue: { date: string; revenueCents: number; orders: number }[];
  customers: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    createdAt: string;
  }[];
  customersPagination?: PaginationMetaDTO;
}

const CATEGORIES = [
  "Tasting Plates",
  "Artisanal Mains",
  "Chef's Signatures",
  "Accompaniments",
  "Patisserie",
  "Cellar & Botanicals",
];

export function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<
    "analytics" | "menu" | "orders" | "reservations"
  >("analytics");

  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [menuList, setMenuList] = useState<MenuItemDTO[]>([]);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [ordersPagination, setOrdersPagination] =
    useState<PaginationMetaDTO | null>(null);
  const [reservations, setReservations] = useState<ReservationDTO[]>([]);
  const [reservationsPagination, setReservationsPagination] =
    useState<PaginationMetaDTO | null>(null);

  const [customersPage, setCustomersPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [reservationsPage, setReservationsPage] = useState(1);

  // Dish editor modal
  const [editingDish, setEditingDish] = useState<Partial<MenuItemDTO> | null>(
    null
  );
  const [dishSaving, setDishSaving] = useState(false);

  const loadAll = async (
    cPage = customersPage,
    oPage = ordersPage,
    rPage = reservationsPage
  ) => {
    try {
      const [aRes, mRes, oRes, rRes] = await Promise.all([
        apiFetch<AnalyticsPayload>(
          `/api/admin/analytics?customersPage=${cPage}&customersLimit=10`
        ),
        apiFetch<{ items: MenuItemDTO[] }>("/api/menu?all=true"),
        apiFetch<{ orders: OrderDTO[]; pagination?: PaginationMetaDTO }>(
          `/api/orders?page=${oPage}&limit=15`
        ),
        apiFetch<{
          reservations: ReservationDTO[];
          pagination?: PaginationMetaDTO;
        }>(`/api/reservations?page=${rPage}&limit=15`),
      ]);
      setAnalytics(aRes);
      setMenuList(mRes.items);
      setOrders(oRes.orders);
      setOrdersPagination(oRes.pagination || null);
      setReservations(rRes.reservations);
      setReservationsPagination(rRes.pagination || null);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll(customersPage, ordersPage, reservationsPage);
    }
  }, [user, customersPage, ordersPage, reservationsPage]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm">
        Loading Executive Console...
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <Navigate to="/auth" replace />;
  }

  const handleOrderStatus = async (id: number, status: string) => {
    await apiFetch(`/api/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const handleReservationStatus = async (id: number, status: string) => {
    await apiFetch(`/api/reservations/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const handleToggleAvailable = async (dish: MenuItemDTO) => {
    await apiFetch(`/api/menu/${dish.id}`, {
      method: "PATCH",
      body: JSON.stringify({ available: !dish.available }),
    });
    loadAll();
  };

  const handleDeleteDish = async (id: number) => {
    if (!window.confirm("Remove this dish from the culinary catalog?")) return;
    await apiFetch(`/api/menu/${id}`, { method: "DELETE" });
    loadAll();
  };

  const handleSaveDish = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingDish) return;
    setDishSaving(true);
    try {
      const payload = {
        name: editingDish.name,
        category: editingDish.category || "Artisanal Mains",
        description: editingDish.description,
        tastingNotes: editingDish.tastingNotes || null,
        pairingSuggestion: editingDish.pairingSuggestion || null,
        allergens: editingDish.allergens || null,
        priceCents: Number(editingDish.priceCents || 3000),
        imageUrl: editingDish.imageUrl || "/images/dish-scallops.jpg",
        dietaryLabels: editingDish.dietaryLabels || [],
        prepTimeMinutes: Number(editingDish.prepTimeMinutes || 18),
        featured: Boolean(editingDish.featured),
        available: editingDish.available !== false,
      };
      if (editingDish.id) {
        await apiFetch(`/api/menu/${editingDish.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/menu", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setEditingDish(null);
      loadAll();
    } finally {
      setDishSaving(false);
    }
  };

  const maxDailyRev = Math.max(
    1,
    ...(analytics?.dailyRevenue.map((d) => d.revenueCents) || [1])
  );

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      {/* Header */}
      <section className="bg-[#173D32] text-[#F8F6F0] py-12 border-b border-[#B89B62]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
              Executive Management
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium mt-1">
              DineDesk Admin Console
            </h1>
          </div>

          <a
            href="/api/admin/sales-report.csv"
            className="inline-flex items-center gap-2.5 px-5 py-3 bg-[#B89B62] text-[#242722] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4BE92] transition-colors self-start md:self-auto"
          >
            <Download className="w-4 h-4" />
            Export Sales Report (CSV)
          </a>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#242722]/12">
          {[
            { id: "analytics", label: "Revenue & Reports", icon: BarChart3 },
            { id: "menu", label: "Food Management", icon: UtensilsCrossed },
            { id: "orders", label: "Order Management", icon: ShoppingBag },
            { id: "reservations", label: "Reservations", icon: Calendar },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() =>
                  setTab(
                    t.id as "analytics" | "menu" | "orders" | "reservations"
                  )
                }
                className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs uppercase tracking-[0.16em] border-b-2 transition-colors cursor-pointer ${
                  tab === t.id
                    ? "border-[#B89B62] text-[#173D32] font-semibold"
                    : "border-transparent text-[#242722]/65 hover:text-[#173D32]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ANALYTICS & REPORTS */}
        {tab === "analytics" && analytics && (
          <div className="space-y-10">
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <div className="flex items-center justify-between text-[#B89B62]">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                    Total Revenue
                  </span>
                  <DollarSign className="w-4 h-4" />
                </div>
                <p className="font-editorial text-4xl font-semibold text-[#173D32] mt-2 tabular-nums">
                  {formatCurrencyExact(analytics.summary.totalRevenueCents)}
                </p>
              </div>

              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <div className="flex items-center justify-between text-[#B89B62]">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                    Total Orders
                  </span>
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <p className="font-editorial text-4xl font-semibold text-[#173D32] mt-2 tabular-nums">
                  {analytics.summary.totalOrders}
                </p>
              </div>

              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <div className="flex items-center justify-between text-[#B89B62]">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                    Avg Check Size
                  </span>
                  <TrendingUp className="w-4 h-4" />
                </div>
                <p className="font-editorial text-4xl font-semibold text-[#173D32] mt-2 tabular-nums">
                  {formatCurrencyExact(analytics.summary.avgOrderCents)}
                </p>
              </div>

              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <div className="flex items-center justify-between text-[#B89B62]">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                    Registered Guests
                  </span>
                  <Users className="w-4 h-4" />
                </div>
                <p className="font-editorial text-4xl font-semibold text-[#173D32] mt-2 tabular-nums">
                  {analytics.summary.customerCount}
                </p>
                <p className="text-xs text-[#242722]/65 mt-1">
                  {analytics.summary.activeReservations} active bookings
                </p>
              </div>
            </div>

            {/* Revenue Chart + Top Dishes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 border border-[#242722]/12 p-6 sm:p-8 space-y-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                    7-Day Performance
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                    Daily Revenue Trend
                  </h2>
                </div>
                <div className="h-56 flex items-end gap-3 pt-4 border-b border-[#242722]/12 pb-2">
                  {analytics.dailyRevenue.map((day) => {
                    const pct = Math.max(
                      8,
                      Math.round((day.revenueCents / maxDailyRev) * 100)
                    );
                    return (
                      <div
                        key={day.date}
                        className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                      >
                        <span className="text-[10px] text-[#173D32] font-medium tabular-nums">
                          {formatCurrency(day.revenueCents)}
                        </span>
                        <div
                          style={{ height: `${pct}%` }}
                          className="w-full max-w-[44px] bg-[#173D32] hover:bg-[#B89B62] transition-colors"
                          title={`${day.date}: ${formatCurrencyExact(
                            day.revenueCents
                          )} (${day.orders} orders)`}
                        />
                        <span className="text-[10px] text-[#242722]/60">
                          {day.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 border border-[#242722]/12 p-6 sm:p-8 space-y-5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                    Sales Reports
                  </p>
                  <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                    Top Performing Dishes
                  </h2>
                </div>
                <div className="divide-y divide-[#242722]/10">
                  {analytics.topDishes.map((d) => (
                    <div
                      key={d.name}
                      className="py-3 flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#242722]">{d.name}</p>
                        <p className="text-xs text-[#242722]/60">
                          {d.quantity} portions sold
                        </p>
                      </div>
                      <span className="font-semibold text-[#173D32] tabular-nums">
                        {formatCurrencyExact(d.revenueCents)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Category Breakdown + Customer Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="border border-[#242722]/12 p-6 space-y-4">
                <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  Revenue by Category
                </h3>
                <div className="space-y-3">
                  {analytics.categoryBreakdown.map((c) => (
                    <div
                      key={c.category}
                      className="flex items-center justify-between text-sm py-2 border-b border-[#242722]/8"
                    >
                      <span className="text-[#242722]">{c.category}</span>
                      <span className="font-semibold text-[#173D32] tabular-nums">
                        {formatCurrencyExact(c.revenueCents)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#242722]/12 p-6 space-y-4">
                <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  Guest Directory
                </h3>
                <div className="divide-y divide-[#242722]/10">
                  {analytics.customers.map((cust) => (
                    <div
                      key={cust.id}
                      className="py-3 flex items-center justify-between text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#242722]">{cust.name}</p>
                        <p className="text-xs text-[#242722]/60">{cust.email}</p>
                      </div>
                      <span className="text-xs text-[#242722]/65">
                        {cust.phone || "—"}
                      </span>
                    </div>
                  ))}
                </div>
                {analytics.customersPagination &&
                  analytics.customersPagination.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-3 border-t border-[#242722]/10 text-xs">
                      <span className="text-[#242722]/65">
                        Page {analytics.customersPagination.page} of{" "}
                        {analytics.customersPagination.totalPages} (
                        {analytics.customersPagination.total} guests)
                      </span>
                      <div className="flex gap-2">
                        <button
                          disabled={customersPage <= 1}
                          onClick={() =>
                            setCustomersPage((p) => Math.max(1, p - 1))
                          }
                          className="px-3 py-1 border border-[#242722]/20 disabled:opacity-40 cursor-pointer"
                        >
                          Prev
                        </button>
                        <button
                          disabled={
                            customersPage >=
                            analytics.customersPagination.totalPages
                          }
                          onClick={() => setCustomersPage((p) => p + 1)}
                          className="px-3 py-1 border border-[#242722]/20 disabled:opacity-40 cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}

        {/* FOOD MANAGEMENT */}
        {tab === "menu" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl font-semibold text-[#173D32]">
                Culinary Catalog ({menuList.length} Dishes)
              </h2>
              <button
                onClick={() =>
                  setEditingDish({
                    name: "",
                    category: "Artisanal Mains",
                    description: "",
                    priceCents: 3800,
                    imageUrl: "/images/dish-scallops.jpg",
                    dietaryLabels: ["Signature"],
                    prepTimeMinutes: 18,
                    featured: false,
                    available: true,
                  })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.16em] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#B89B62]" />
                Add Dish
              </button>
            </div>

            <div className="overflow-x-auto border border-[#242722]/12">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EAE4D8]/60 text-[11px] uppercase tracking-[0.16em] text-[#173D32]">
                  <tr>
                    <th className="p-4">Dish</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242722]/10">
                  {menuList.map((dish) => (
                    <tr key={dish.id} className="hover:bg-[#EAE4D8]/25">
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="w-12 h-12 object-cover bg-[#EAE4D8] shrink-0"
                        />
                        <div>
                          <p className="font-editorial text-lg font-semibold text-[#173D32]">
                            {dish.name}
                          </p>
                          <p className="text-xs text-[#242722]/60 line-clamp-1 max-w-xs">
                            {dish.description}
                          </p>
                        </div>
                      </td>
                      <td className="p-4 text-xs uppercase tracking-wider text-[#242722]/75">
                        {dish.category}
                      </td>
                      <td className="p-4 font-semibold tabular-nums">
                        {formatCurrencyExact(dish.priceCents)}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleAvailable(dish)}
                          className={`px-3 py-1 text-[10px] uppercase tracking-[0.14em] border rounded-full cursor-pointer ${
                            dish.available
                              ? "bg-[#173D32]/10 text-[#173D32] border-[#173D32]/25"
                              : "bg-[#8B3A3A]/10 text-[#8B3A3A] border-[#8B3A3A]/25"
                          }`}
                        >
                          {dish.available ? "Available" : "86'd / Hidden"}
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => setEditingDish(dish)}
                          className="p-2 text-[#173D32] hover:bg-[#EAE4D8] cursor-pointer"
                          aria-label="Edit dish"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDish(dish.id)}
                          className="p-2 text-[#8B3A3A] hover:bg-[#EAE4D8] cursor-pointer"
                          aria-label="Delete dish"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDER MANAGEMENT */}
        {tab === "orders" && (
          <div className="space-y-4">
            <h2 className="font-editorial text-3xl font-semibold text-[#173D32]">
              All Orders ({ordersPagination?.total ?? orders.length})
            </h2>
            <div className="overflow-x-auto border border-[#242722]/12">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EAE4D8]/60 text-[11px] uppercase tracking-[0.16em] text-[#173D32]">
                  <tr>
                    <th className="p-4">Ref</th>
                    <th className="p-4">Guest</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242722]/10">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="p-4">
                        <p className="font-semibold text-[#173D32]">
                          {o.orderNumber}
                        </p>
                        <p className="text-xs text-[#242722]/60">
                          {formatTimeAgo(o.createdAt)}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="font-medium">{o.customerName}</p>
                        <p className="text-xs text-[#242722]/60">
                          {o.fulfillmentType.replace("_", " ")} ·{" "}
                          {o.tableOrAddress || "—"}
                        </p>
                      </td>
                      <td className="p-4 text-xs text-[#242722]/80 max-w-xs">
                        {o.items
                          .map((i) => `${i.quantity}× ${i.itemName}`)
                          .join(", ")}
                      </td>
                      <td className="p-4 font-semibold tabular-nums">
                        {formatCurrencyExact(o.totalCents)}
                      </td>
                      <td className="p-4">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            handleOrderStatus(o.id, e.target.value)
                          }
                          className="px-3 py-1.5 border border-[#242722]/20 bg-[#F8F6F0] text-xs uppercase tracking-wider"
                        >
                          <option value="placed">Placed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="preparing">Preparing</option>
                          <option value="ready">Ready</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {ordersPagination && ordersPagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-[#242722]/65">
                  Page {ordersPagination.page} of {ordersPagination.totalPages} (
                  {ordersPagination.total} orders)
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={ordersPage <= 1}
                    onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                    className="px-4 py-1.5 border border-[#242722]/20 disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    disabled={ordersPage >= ordersPagination.totalPages}
                    onClick={() => setOrdersPage((p) => p + 1)}
                    className="px-4 py-1.5 border border-[#242722]/20 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* RESERVATION MANAGEMENT */}
        {tab === "reservations" && (
          <div className="space-y-4">
            <h2 className="font-editorial text-3xl font-semibold text-[#173D32]">
              Salon Reservations (
              {reservationsPagination?.total ?? reservations.length})
            </h2>
            <div className="overflow-x-auto border border-[#242722]/12">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EAE4D8]/60 text-[11px] uppercase tracking-[0.16em] text-[#173D32]">
                  <tr>
                    <th className="p-4">Code</th>
                    <th className="p-4">Guest</th>
                    <th className="p-4">Date &amp; Time</th>
                    <th className="p-4">Party &amp; Room</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242722]/10">
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td className="p-4 font-semibold text-[#173D32]">
                        {r.confirmationCode}
                      </td>
                      <td className="p-4">
                        <p className="font-medium">{r.customerName}</p>
                        <p className="text-xs text-[#242722]/60">
                          {r.customerEmail}
                        </p>
                      </td>
                      <td className="p-4">
                        <p>{formatDateReadable(r.reservationDate)}</p>
                        <p className="text-xs text-[#242722]/60">{r.timeSlot}</p>
                      </td>
                      <td className="p-4">
                        <p>{r.guestCount} Guests</p>
                        <p className="text-xs text-[#242722]/60">
                          {r.seatingArea}
                        </p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={r.status} />
                          <select
                            value={r.status}
                            onChange={(e) =>
                              handleReservationStatus(r.id, e.target.value)
                            }
                            className="px-2.5 py-1 border border-[#242722]/20 bg-[#F8F6F0] text-xs"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="seated">Seated</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {reservationsPagination &&
              reservationsPagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-[#242722]/65">
                    Page {reservationsPagination.page} of{" "}
                    {reservationsPagination.totalPages} (
                    {reservationsPagination.total} reservations)
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={reservationsPage <= 1}
                      onClick={() =>
                        setReservationsPage((p) => Math.max(1, p - 1))
                      }
                      className="px-4 py-1.5 border border-[#242722]/20 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      disabled={
                        reservationsPage >= reservationsPagination.totalPages
                      }
                      onClick={() => setReservationsPage((p) => p + 1)}
                      className="px-4 py-1.5 border border-[#242722]/20 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>

      {/* Add / Edit Dish Modal */}
      {editingDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEditingDish(null)}
            className="fixed inset-0 bg-[#242722]/60"
          />
          <form
            onSubmit={handleSaveDish}
            className="relative bg-[#F8F6F0] max-w-lg w-full p-7 border border-[#242722]/15 shadow-2xl space-y-4 z-10 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                {editingDish.id ? "Edit Dish" : "Add New Dish"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="p-1.5 hover:bg-[#EAE4D8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#242722]/70 mb-1">
                Dish Name
              </label>
              <input
                required
                value={editingDish.name || ""}
                onChange={(e) =>
                  setEditingDish({ ...editingDish, name: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#242722]/20 bg-[#F8F6F0] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#242722]/70 mb-1">
                  Category
                </label>
                <select
                  value={editingDish.category || "Artisanal Mains"}
                  onChange={(e) =>
                    setEditingDish({ ...editingDish, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#242722]/20 bg-[#F8F6F0] text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#242722]/70 mb-1">
                  Price (USD $)
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="1"
                  value={((editingDish.priceCents || 0) / 100).toFixed(2)}
                  onChange={(e) =>
                    setEditingDish({
                      ...editingDish,
                      priceCents: Math.round(Number(e.target.value) * 100),
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#242722]/20 bg-[#F8F6F0] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#242722]/70 mb-1">
                Description
              </label>
              <textarea
                required
                rows={3}
                value={editingDish.description || ""}
                onChange={(e) =>
                  setEditingDish({
                    ...editingDish,
                    description: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 border border-[#242722]/20 bg-[#F8F6F0] text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#242722]/70 mb-1">
                Image URL
              </label>
              <input
                required
                value={editingDish.imageUrl || ""}
                onChange={(e) =>
                  setEditingDish({ ...editingDish, imageUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-[#242722]/20 bg-[#F8F6F0] text-sm"
              />
            </div>

            <div className="flex items-center gap-6 pt-1">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(editingDish.featured)}
                  onChange={(e) =>
                    setEditingDish({
                      ...editingDish,
                      featured: e.target.checked,
                    })
                  }
                />
                Featured on Homepage
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={editingDish.available !== false}
                  onChange={(e) =>
                    setEditingDish({
                      ...editingDish,
                      available: e.target.checked,
                    })
                  }
                />
                Available for Order
              </label>
            </div>

            <button
              type="submit"
              disabled={dishSaving}
              className="w-full py-3 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium cursor-pointer"
            >
              {dishSaving ? "Saving..." : "Save Culinary Item"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
