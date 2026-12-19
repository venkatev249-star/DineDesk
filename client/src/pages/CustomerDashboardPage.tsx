import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  User,
  ShoppingBag,
  Calendar,
  Settings,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiFetch, type OrderDTO, type ReservationDTO, type UserDTO } from "../lib/api";
import { formatCurrencyExact, formatDateReadable, formatTimeAgo } from "../lib/format";
import { StatusBadge } from "../components/StatusBadge";

export function CustomerDashboardPage() {
  const { user, loading, setUser } = useAuth();
  const [tab, setTab] = useState<"overview" | "orders" | "reservations" | "settings">(
    "overview"
  );
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [reservations, setReservations] = useState<ReservationDTO[]>([]);

  // Settings form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dietaryNotes, setDietaryNotes] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone || "");
    setDietaryNotes(user.dietaryNotes || "");

    apiFetch<{ orders: OrderDTO[] }>("/api/orders/my")
      .then((res) => setOrders(res.orders))
      .catch(() => {});
    apiFetch<{ reservations: ReservationDTO[] }>("/api/reservations/my")
      .then((res) => setReservations(res.reservations))
      .catch(() => {});
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#242722]/60">
        Loading your guest profile...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setErrorMsg(null);
    try {
      const res = await apiFetch<{ user: UserDTO }>("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          phone,
          dietaryNotes,
          newPassword: newPassword || undefined,
        }),
      });
      setUser(res.user);
      setNewPassword("");
      setSavedMsg("Your dining profile has been updated.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save settings");
    }
  };

  const handleCancelReservation = async (id: number) => {
    try {
      await apiFetch(`/api/reservations/${id}/cancel`, { method: "POST" });
      const res = await apiFetch<{ reservations: ReservationDTO[] }>(
        "/api/reservations/my"
      );
      setReservations(res.reservations);
    } catch {
      // Ignore
    }
  };

  const activeOrder = orders.find(
    (o) => !["completed", "cancelled"].includes(o.status)
  );

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      {/* Header */}
      <section className="bg-[#173D32] text-[#F8F6F0] py-14 border-b border-[#B89B62]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
              Guest Portfolio
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium mt-1">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-[#EAE4D8]/80 mt-2">
              {user.email}
              {user.dietaryNotes ? ` · ${user.dietaryNotes}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="px-5 py-2.5 bg-[#B89B62] text-[#242722] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#D4BE92] transition-colors"
            >
              Order Dining
            </Link>
            <Link
              to="/reservations"
              className="px-5 py-2.5 border border-[#EAE4D8]/35 text-[#F8F6F0] text-xs uppercase tracking-[0.16em] hover:border-[#B89B62] transition-colors"
            >
              Reserve Table
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        {/* Sub-navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#242722]/12 mb-10">
          {[
            { id: "overview", label: "Profile & Overview", icon: User },
            { id: "orders", label: "Orders & Tracking", icon: ShoppingBag },
            { id: "reservations", label: "Reservations", icon: Calendar },
            { id: "settings", label: "Account Settings", icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() =>
                  setTab(
                    t.id as "overview" | "orders" | "reservations" | "settings"
                  )
                }
                className={`flex items-center gap-2 whitespace-nowrap px-4 py-3 text-xs uppercase tracking-[0.16em] border-b-2 transition-colors cursor-pointer ${
                  tab === t.id
                    ? "border-[#B89B62] text-[#173D32] font-semibold"
                    : "border-transparent text-[#242722]/65 hover:text-[#173D32]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-10">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                  Member Profile
                </p>
                <p className="font-editorial text-2xl font-semibold text-[#173D32] mt-2">
                  {user.name}
                </p>
                <p className="text-xs text-[#242722]/70 mt-1">
                  {user.phone || "No phone saved"}
                </p>
              </div>

              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                  Culinary Orders
                </p>
                <p className="font-editorial text-4xl font-semibold text-[#173D32] mt-2 tabular-nums">
                  {orders.length}
                </p>
                <p className="text-xs text-[#242722]/70 mt-1">
                  {activeOrder
                    ? `Active: ${activeOrder.orderNumber} (${activeOrder.status})`
                    : "No active kitchen tickets"}
                </p>
              </div>

              <div className="p-6 border border-[#242722]/12 bg-[#EAE4D8]/35">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                  Table Reservations
                </p>
                <p className="font-editorial text-4xl font-semibold text-[#173D32] mt-2 tabular-nums">
                  {reservations.length}
                </p>
                <p className="text-xs text-[#242722]/70 mt-1">
                  {reservations.filter((r) => r.status === "confirmed").length}{" "}
                  upcoming confirmed
                </p>
              </div>
            </div>

            {activeOrder && (
              <div className="p-6 border border-[#B89B62] bg-[#F8F6F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
                    Live Order In Progress
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                      {activeOrder.orderNumber}
                    </h3>
                    <StatusBadge status={activeOrder.status} />
                  </div>
                  <p className="text-xs text-[#242722]/70 mt-1">
                    {activeOrder.items
                      .map((i) => `${i.quantity}× ${i.itemName}`)
                      .join(", ")}
                  </p>
                </div>
                <Link
                  to={`/orders?code=${encodeURIComponent(activeOrder.orderNumber)}`}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.16em]"
                >
                  Track Live
                  <ArrowRight className="w-3.5 h-3.5 text-[#B89B62]" />
                </Link>
              </div>
            )}

            {/* Recent Orders & Upcoming Reservations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="border border-[#242722]/12 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                    Recent Orders
                  </h2>
                  <button
                    onClick={() => setTab("orders")}
                    className="text-xs uppercase tracking-[0.14em] text-[#B89B62] cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                {orders.slice(0, 3).map((o) => (
                  <div
                    key={o.id}
                    className="p-4 bg-[#EAE4D8]/35 border border-[#242722]/10 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#173D32]">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-[#242722]/70 mt-0.5">
                        {formatTimeAgo(o.createdAt)} ·{" "}
                        {formatCurrencyExact(o.totalCents)}
                      </p>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
                {orders.length === 0 && (
                  <p className="text-sm text-[#242722]/60">No orders yet.</p>
                )}
              </div>

              <div className="border border-[#242722]/12 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                    Upcoming Reservations
                  </h2>
                  <button
                    onClick={() => setTab("reservations")}
                    className="text-xs uppercase tracking-[0.14em] text-[#B89B62] cursor-pointer"
                  >
                    View All
                  </button>
                </div>
                {reservations.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    className="p-4 bg-[#EAE4D8]/35 border border-[#242722]/10 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#173D32]">
                        {formatDateReadable(r.reservationDate)} · {r.timeSlot}
                      </p>
                      <p className="text-xs text-[#242722]/70 mt-0.5">
                        {r.guestCount} Guests · {r.seatingArea}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
                {reservations.length === 0 && (
                  <p className="text-sm text-[#242722]/60">
                    No reservations yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-[#242722]/65">
                You have not placed any orders yet.
              </p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="p-6 border border-[#242722]/12 bg-[#F8F6F0] flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-editorial text-2xl font-semibold text-[#173D32]">
                        {o.orderNumber}
                      </span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="text-sm text-[#242722]/80">
                      {o.items
                        .map((i) => `${i.quantity}× ${i.itemName}`)
                        .join(" · ")}
                    </p>
                    <p className="text-xs text-[#242722]/60">
                      {formatTimeAgo(o.createdAt)} ·{" "}
                      {o.fulfillmentType.replace("_", " ").toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-semibold text-[#173D32] tabular-nums">
                      {formatCurrencyExact(o.totalCents)}
                    </span>
                    <Link
                      to={`/orders?code=${encodeURIComponent(o.orderNumber)}`}
                      className="px-4 py-2 border border-[#173D32] text-[#173D32] text-xs uppercase tracking-[0.14em] hover:bg-[#173D32] hover:text-[#F8F6F0] transition-colors"
                    >
                      Track
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* RESERVATIONS TAB */}
        {tab === "reservations" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reservations.map((r) => (
              <div
                key={r.id}
                className="p-6 border border-[#242722]/12 bg-[#F8F6F0] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.18em] uppercase text-[#B89B62]">
                    {r.confirmationCode}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  {formatDateReadable(r.reservationDate)} at {r.timeSlot}
                </h3>
                <p className="text-sm text-[#242722]/80">
                  {r.guestCount} Guests · {r.seatingArea}
                  {r.occasion ? ` · ${r.occasion}` : ""}
                </p>
                {r.specialRequests && (
                  <p className="text-xs text-[#242722]/65 italic">
                    &ldquo;{r.specialRequests}&rdquo;
                  </p>
                )}
                {r.status === "confirmed" && (
                  <button
                    onClick={() => handleCancelReservation(r.id)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#8B3A3A] hover:underline pt-2 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel Reservation
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ACCOUNT SETTINGS TAB */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-xl border border-[#242722]/12 p-7 sm:p-9 space-y-5 bg-[#F8F6F0]"
          >
            <h2 className="font-editorial text-3xl font-semibold text-[#173D32]">
              Account &amp; Dining Preferences
            </h2>
            {savedMsg && (
              <div className="p-3.5 bg-[#173D32]/10 border border-[#173D32]/30 text-sm text-[#173D32] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </div>
            )}
            {errorMsg && (
              <div className="p-3.5 bg-[#8B3A3A]/10 border border-[#8B3A3A]/30 text-sm text-[#8B3A3A]">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                Full Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-[#242722]/20 bg-[#F8F6F0] text-sm focus:outline-none focus:border-[#173D32]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                Phone Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-[#242722]/20 bg-[#F8F6F0] text-sm focus:outline-none focus:border-[#173D32]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                Dietary &amp; Pairing Notes
              </label>
              <textarea
                rows={3}
                value={dietaryNotes}
                onChange={(e) => setDietaryNotes(e.target.value)}
                className="w-full px-4 py-3 border border-[#242722]/20 bg-[#F8F6F0] text-sm focus:outline-none focus:border-[#173D32]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                New Password (Optional)
              </label>
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Leave blank to keep current password"
                className="w-full px-4 py-3 border border-[#242722]/20 bg-[#F8F6F0] text-sm focus:outline-none focus:border-[#173D32]"
              />
            </div>

            <button
              type="submit"
              className="px-7 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] cursor-pointer"
            >
              Save Preferences
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
