import { useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import {
  ChefHat,
  RefreshCw,
  Clock,
  CheckCircle2,
  Flame,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiFetch, type OrderDTO } from "../lib/api";
import { formatTimeAgo } from "../lib/format";
import { StatusBadge } from "../components/StatusBadge";

type KitchenFilter = "active" | "incoming" | "preparing" | "ready" | "completed";

export function KitchenDashboardPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [filter, setFilter] = useState<KitchenFilter>("active");
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await apiFetch<{ orders: OrderDTO[] }>("/api/orders?limit=50");
      setOrders(res.orders);
    } catch {
      // Ignore transient polling error
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user || !["kitchen", "admin"].includes(user.role)) return;
    loadOrders();
    const timer = setInterval(loadOrders, 5000);
    return () => clearInterval(timer);
  }, [user, loadOrders]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm">
        Loading Kitchen Display System...
      </div>
    );
  }

  if (!user || !["kitchen", "admin"].includes(user.role)) {
    return <Navigate to="/auth" replace />;
  }

  const updateStatus = async (orderId: number, status: OrderDTO["status"]) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      loadOrders();
    } catch {
      // Ignore
    }
  };

  const incomingCount = orders.filter(
    (o) => o.status === "placed" || o.status === "confirmed"
  ).length;
  const preparingCount = orders.filter((o) => o.status === "preparing").length;
  const readyCount = orders.filter((o) => o.status === "ready").length;
  const completedCount = orders.filter((o) => o.status === "completed").length;

  const visibleOrders = orders.filter((o) => {
    if (filter === "active")
      return ["placed", "confirmed", "preparing", "ready"].includes(o.status);
    if (filter === "incoming")
      return o.status === "placed" || o.status === "confirmed";
    return o.status === filter;
  });

  return (
    <div className="min-h-screen bg-[#242722] text-[#F8F6F0]">
      {/* KDS Header */}
      <header className="bg-[#173D32] border-b border-[#B89B62]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full border border-[#B89B62] flex items-center justify-center text-[#B89B62]">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#B89B62] font-semibold">
                Brigade Pass · Live KDS
              </p>
              <h1 className="font-editorial text-3xl font-semibold">
                Kitchen Operations Display
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#242722]/40 border border-[#EAE4D8]/15 text-xs text-[#EAE4D8]">
              <span className="w-2 h-2 rounded-full bg-[#B89B62] animate-pulse" />
              Auto-sync 5s
            </span>
            <button
              onClick={loadOrders}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#B89B62]/50 text-xs uppercase tracking-[0.16em] hover:bg-[#B89B62] hover:text-[#242722] transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-8">
        {/* Live Counts / Filter Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            {
              key: "active",
              label: "All Active",
              count: incomingCount + preparingCount + readyCount,
              icon: Bell,
            },
            {
              key: "incoming",
              label: "Incoming",
              count: incomingCount,
              icon: Clock,
            },
            {
              key: "preparing",
              label: "Preparing",
              count: preparingCount,
              icon: Flame,
            },
            {
              key: "ready",
              label: "Ready",
              count: readyCount,
              icon: CheckCircle2,
            },
            {
              key: "completed",
              label: "Completed",
              count: completedCount,
              icon: CheckCircle2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key as KitchenFilter)}
                className={`p-4 text-left border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#173D32] border-[#B89B62] text-[#F8F6F0]"
                    : "bg-[#2C302A] border-[#EAE4D8]/12 text-[#EAE4D8]/80 hover:border-[#B89B62]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#B89B62]">
                    {tab.label}
                  </span>
                  <Icon className="w-4 h-4 text-[#B89B62]" />
                </div>
                <p className="font-editorial text-3xl font-semibold mt-1 tabular-nums">
                  {tab.count}
                </p>
              </button>
            );
          })}
        </div>

        {/* Order Tickets Grid */}
        {visibleOrders.length === 0 ? (
          <div className="p-16 text-center border border-[#EAE4D8]/12 bg-[#2C302A]">
            <p className="font-editorial text-3xl text-[#EAE4D8]">
              Pass Clear — No Orders in This Queue
            </p>
            <p className="text-sm text-[#EAE4D8]/60 mt-2">
              Incoming orders appear automatically as guests place them.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleOrders.map((order) => (
              <article
                key={order.id}
                className="bg-[#F8F6F0] text-[#242722] border border-[#B89B62]/40 flex flex-col justify-between"
              >
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#242722]/12">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-editorial text-2xl font-bold text-[#173D32]">
                          {order.orderNumber}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="text-xs text-[#242722]/65 mt-1">
                        {formatTimeAgo(order.createdAt)} ·{" "}
                        {order.fulfillmentType.replace("_", " ").toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-[#242722]/80">
                    <p className="font-semibold text-[#173D32]">
                      {order.customerName}
                    </p>
                    {order.tableOrAddress && (
                      <p className="text-[#242722]/70">{order.tableOrAddress}</p>
                    )}
                  </div>

                  {/* Line Items */}
                  <ul className="space-y-2 py-2 border-t border-b border-[#242722]/10">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="font-medium">
                          <span className="inline-block w-6 font-bold text-[#173D32] tabular-nums">
                            {item.quantity}×
                          </span>
                          {item.itemName}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.notes && (
                    <div className="p-3 bg-[#B89B62]/15 border-l-2 border-[#B89B62] text-xs text-[#242722]">
                      <strong>Chef Note:</strong> {order.notes}
                    </div>
                  )}
                </div>

                {/* Action Footer */}
                <div className="p-4 bg-[#EAE4D8]/60 border-t border-[#242722]/12 flex gap-2">
                  {order.status === "placed" && (
                    <button
                      onClick={() => updateStatus(order.id, "confirmed")}
                      className="flex-1 py-2.5 bg-[#173D32] text-[#F8F6F0] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#102B23] cursor-pointer"
                    >
                      Confirm Ticket
                    </button>
                  )}
                  {(order.status === "placed" ||
                    order.status === "confirmed") && (
                    <button
                      onClick={() => updateStatus(order.id, "preparing")}
                      className="flex-1 py-2.5 bg-[#B89B62] text-[#242722] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#D4BE92] cursor-pointer"
                    >
                      Start Fire
                    </button>
                  )}
                  {order.status === "preparing" && (
                    <button
                      onClick={() => updateStatus(order.id, "ready")}
                      className="flex-1 py-2.5 bg-[#173D32] text-[#F8F6F0] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#102B23] cursor-pointer"
                    >
                      Mark Ready
                    </button>
                  )}
                  {order.status === "ready" && (
                    <button
                      onClick={() => updateStatus(order.id, "completed")}
                      className="flex-1 py-2.5 bg-[#242722] text-[#F8F6F0] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-black cursor-pointer"
                    >
                      Complete Service
                    </button>
                  )}
                  {order.status === "completed" && (
                    <span className="w-full text-center text-[11px] uppercase tracking-[0.16em] text-[#242722]/55 py-1">
                      Served &amp; Archived
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
