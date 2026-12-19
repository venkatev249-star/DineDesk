import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, RefreshCw, ArrowRight, Check } from "lucide-react";
import { apiFetch, type OrderDTO } from "../lib/api";
import { formatCurrencyExact, formatTimeAgo } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/StatusBadge";

const TRACK_STEPS = [
  { key: "placed", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "ready", label: "Ready" },
  { key: "completed", label: "Completed" },
];

export function OrdersPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get("code") || "DD-2601";

  const [trackCode, setTrackCode] = useState(initialCode);
  const [trackedOrder, setTrackedOrder] = useState<OrderDTO | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [myOrders, setMyOrders] = useState<OrderDTO[]>([]);

  const fetchTracked = async (code: string) => {
    if (!code.trim()) return;
    setTrackError(null);
    try {
      const res = await apiFetch<{ order: OrderDTO }>(
        `/api/orders/track/${encodeURIComponent(code.trim())}`
      );
      setTrackedOrder(res.order);
    } catch (err) {
      setTrackedOrder(null);
      setTrackError(err instanceof Error ? err.message : "Order not found");
    }
  };

  useEffect(() => {
    fetchTracked(initialCode);
  }, [initialCode]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ orders: OrderDTO[] }>("/api/orders/my")
      .then((res) => setMyOrders(res.orders))
      .catch(() => {});
  }, [user]);

  // Poll live order status every 8 seconds while viewing
  useEffect(() => {
    if (!trackedOrder) return;
    const timer = setInterval(() => {
      fetchTracked(trackedOrder.orderNumber);
    }, 8000);
    return () => clearInterval(timer);
  }, [trackedOrder?.orderNumber]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    fetchTracked(trackCode);
  };

  const activeStepIndex = trackedOrder
    ? TRACK_STEPS.findIndex((s) => s.key === trackedOrder.status)
    : -1;

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      <section className="bg-[#173D32] text-[#F8F6F0] py-16 border-b border-[#B89B62]/25">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B89B62] font-semibold">
            Live Culinary Progress
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium">
            Track Your Order
          </h1>
          <p className="text-sm text-[#EAE4D8]/80 max-w-xl mx-auto">
            Follow every course from our open kitchen pass to your dining room
            table or doorstep.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-12">
        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 bg-[#EAE4D8]/45 p-5 border border-[#242722]/12"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#242722]/45 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Enter Order Reference (e.g. DD-2601)"
              className="w-full pl-11 pr-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm uppercase focus:outline-none focus:border-[#173D32]"
            />
          </div>
          <button
            type="submit"
            className="px-7 py-3 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] transition-colors cursor-pointer"
          >
            Locate Order
          </button>
        </form>

        {trackError && (
          <div className="p-5 border border-[#8B3A3A]/30 bg-[#8B3A3A]/10 text-sm text-[#8B3A3A]">
            {trackError}
          </div>
        )}

        {/* Tracked Order Card */}
        {trackedOrder && (
          <div className="bg-[#F8F6F0] border border-[#242722]/15 p-7 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#242722]/10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
                  Order Reference
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <h2 className="font-editorial text-3xl font-semibold text-[#173D32]">
                    {trackedOrder.orderNumber}
                  </h2>
                  <StatusBadge status={trackedOrder.status} />
                </div>
                <p className="text-xs text-[#242722]/65 mt-1">
                  Placed {formatTimeAgo(trackedOrder.createdAt)} ·{" "}
                  {trackedOrder.fulfillmentType.replace("_", " ").toUpperCase()}
                  {trackedOrder.tableOrAddress
                    ? ` · ${trackedOrder.tableOrAddress}`
                    : ""}
                </p>
              </div>

              <button
                onClick={() => fetchTracked(trackedOrder.orderNumber)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#242722]/20 text-xs uppercase tracking-[0.14em] hover:border-[#173D32] cursor-pointer self-start"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#B89B62]" />
                Refresh
              </button>
            </div>

            {/* Stepper */}
            {trackedOrder.status !== "cancelled" && (
              <div className="grid grid-cols-5 gap-2">
                {TRACK_STEPS.map((step, idx) => {
                  const done = idx <= activeStepIndex;
                  return (
                    <div key={step.key} className="text-center space-y-2">
                      <div className="flex items-center">
                        <div
                          className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center border text-xs ${
                            done
                              ? "bg-[#173D32] border-[#173D32] text-[#F8F6F0]"
                              : "bg-[#F8F6F0] border-[#242722]/20 text-[#242722]/45"
                          }`}
                        >
                          {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                        </div>
                      </div>
                      <p
                        className={`text-[10px] sm:text-xs uppercase tracking-[0.12em] ${
                          done
                            ? "text-[#173D32] font-semibold"
                            : "text-[#242722]/50"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Itemized Dishes */}
            <div className="space-y-3 pt-2">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#242722]/60 font-semibold">
                Curated Courses
              </h3>
              <div className="divide-y divide-[#242722]/10 border-t border-b border-[#242722]/10">
                {trackedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={item.itemImage}
                        alt={item.itemName}
                        className="w-12 h-12 object-cover bg-[#EAE4D8]"
                      />
                      <div>
                        <p className="font-editorial text-lg font-semibold text-[#242722]">
                          {item.itemName}
                        </p>
                        <p className="text-xs text-[#242722]/60">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-[#173D32] tabular-nums">
                      {formatCurrencyExact(item.unitPriceCents * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-[#173D32]">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrencyExact(trackedOrder.totalCents)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Signed-in Recent Orders */}
        {user ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-3xl font-semibold text-[#173D32]">
                Your Recent Orders
              </h2>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#173D32] hover:text-[#B89B62]"
              >
                Full Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {myOrders.length === 0 ? (
              <p className="text-sm text-[#242722]/65">
                You have not placed an order yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {myOrders.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => {
                      setTrackCode(o.orderNumber);
                      fetchTracked(o.orderNumber);
                    }}
                    className="text-left p-5 bg-[#F8F6F0] border border-[#242722]/12 hover:border-[#B89B62] transition-colors space-y-2 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-editorial text-xl font-semibold text-[#173D32]">
                        {o.orderNumber}
                      </span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="text-xs text-[#242722]/70">
                      {o.items.map((i) => `${i.quantity}× ${i.itemName}`).join(", ")}
                    </p>
                    <p className="text-sm font-medium text-[#242722] tabular-nums">
                      {formatCurrencyExact(o.totalCents)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 bg-[#EAE4D8]/45 border border-[#242722]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[#242722]/80">
              Sign in to view your complete order history and saved dining
              preferences.
            </p>
            <Link
              to="/auth"
              className="px-6 py-2.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.16em]"
            >
              Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
