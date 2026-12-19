import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Smartphone,
  Utensils,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { apiFetch, type OrderDTO } from "../lib/api";
import { formatCurrencyExact } from "../lib/format";

export function CheckoutPage() {
  const { items, updateQuantity, removeItem, subtotalCents, clearCart } =
    useCart();
  const { user } = useAuth();

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [fulfillmentType, setFulfillmentType] = useState<
    "dine_in" | "pickup" | "delivery"
  >("dine_in");
  const [tableOrAddress, setTableOrAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "apple_pay" | "pay_at_table"
  >("card");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDTO | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((p) => p || user.name);
      setCustomerEmail((p) => p || user.email);
      setCustomerPhone((p) => p || user.phone || "");
    }
  }, [user]);

  const taxCents = Math.round(subtotalCents * 0.085);
  const serviceFeeCents = fulfillmentType === "delivery" ? 1200 : 0;
  const totalCents = subtotalCents + taxCents + serviceFeeCents;

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: OrderDTO }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          fulfillmentType,
          tableOrAddress:
            tableOrAddress ||
            (fulfillmentType === "pickup" ? "Concierge Desk Pickup" : "Salon Table"),
          paymentMethod,
          notes,
          items: items.map((i) => ({
            menuItemId: i.menuItem.id,
            quantity: i.quantity,
          })),
        }),
      });
      setConfirmedOrder(res.order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-[#F8F6F0] py-16 lg:py-24 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto bg-[#F8F6F0] border border-[#B89B62] p-8 sm:p-12 space-y-6 animate-fade-up">
          <div className="flex items-center gap-3 text-[#173D32]">
            <CheckCircle2 className="w-9 h-9 text-[#B89B62]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#B89B62] font-semibold">
                Order Confirmed
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl font-semibold">
                Sent to the Culinary Brigade
              </h1>
            </div>
          </div>

          <div className="bg-[#EAE4D8]/60 p-6 grid grid-cols-2 sm:grid-cols-3 gap-4 border border-[#242722]/10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#242722]/55">
                Order Number
              </p>
              <p className="font-editorial text-2xl font-semibold text-[#173D32] mt-1">
                {confirmedOrder.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#242722]/55">
                Service Mode
              </p>
              <p className="text-sm font-medium capitalize text-[#242722] mt-1">
                {confirmedOrder.fulfillmentType.replace("_", " ")}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#242722]/55">
                Total Charged
              </p>
              <p className="text-base font-semibold text-[#173D32] mt-1 tabular-nums">
                {formatCurrencyExact(confirmedOrder.totalCents)}
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#242722]/10 pt-4">
            {confirmedOrder.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between text-sm text-[#242722]"
              >
                <span>
                  {item.quantity} × {item.itemName}
                </span>
                <span className="tabular-nums">
                  {formatCurrencyExact(item.unitPriceCents * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <Link
              to={`/orders?code=${encodeURIComponent(confirmedOrder.orderNumber)}`}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] transition-colors"
            >
              Track Live Order Status
              <ArrowRight className="w-4 h-4 text-[#B89B62]" />
            </Link>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#242722]/25 text-[#242722] text-xs uppercase tracking-[0.18em] font-medium hover:border-[#173D32]"
            >
              Return to Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      <section className="bg-[#173D32] text-[#F8F6F0] py-14 border-b border-[#B89B62]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
            Culinary Checkout
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium mt-2">
            Your Shopping Bag &amp; Order Details
          </h1>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
        {items.length === 0 ? (
          <div className="text-center py-20 border border-[#242722]/12 bg-[#EAE4D8]/35">
            <ShoppingBag className="w-10 h-10 text-[#173D32] mx-auto mb-4" />
            <h2 className="font-editorial text-3xl text-[#173D32]">
              Your Shopping Bag is Empty
            </h2>
            <p className="text-sm text-[#242722]/70 mt-2 mb-6">
              Select dishes from our seasonal culinary collection to begin.
            </p>
            <Link
              to="/menu"
              className="inline-block px-7 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em]"
            >
              Explore Our Menu
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12"
          >
            {/* Left Checkout Details */}
            <div className="lg:col-span-7 space-y-8">
              {error && (
                <div className="p-4 bg-[#8B3A3A]/10 border border-[#8B3A3A]/30 text-sm text-[#8B3A3A]">
                  {error}
                </div>
              )}

              {/* Fulfillment Type */}
              <div className="bg-[#F8F6F0] border border-[#242722]/12 p-6 sm:p-8 space-y-4">
                <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  1. Dining Preference
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: "dine_in",
                      label: "Dine-In Table",
                      sub: "Served in salon",
                    },
                    {
                      id: "pickup",
                      label: "Concierge Pickup",
                      sub: "Ready at host desk",
                    },
                    {
                      id: "delivery",
                      label: "White-Glove Delivery",
                      sub: "+$12 courier fee",
                    },
                  ].map((opt) => (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() =>
                        setFulfillmentType(
                          opt.id as "dine_in" | "pickup" | "delivery"
                        )
                      }
                      className={`p-4 text-left border transition-colors cursor-pointer ${
                        fulfillmentType === opt.id
                          ? "border-[#173D32] bg-[#173D32]/5"
                          : "border-[#242722]/15 hover:border-[#B89B62]"
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#173D32]">
                        {opt.label}
                      </p>
                      <p className="text-xs text-[#242722]/65 mt-0.5">
                        {opt.sub}
                      </p>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                    {fulfillmentType === "dine_in"
                      ? "Table Number or Salon Area (Optional)"
                      : fulfillmentType === "delivery"
                      ? "Delivery Street Address & Suite"
                      : "Preferred Pickup Note"}
                  </label>
                  <input
                    required={fulfillmentType === "delivery"}
                    value={tableOrAddress}
                    onChange={(e) => setTableOrAddress(e.target.value)}
                    placeholder={
                      fulfillmentType === "dine_in"
                        ? "e.g. Salon Table 04"
                        : fulfillmentType === "delivery"
                        ? "742 Madison Avenue, Apt 8B"
                        : "Arriving around 7:30 PM"
                    }
                    className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              {/* Guest Info */}
              <div className="bg-[#F8F6F0] border border-[#242722]/12 p-6 sm:p-8 space-y-4">
                <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  2. Guest Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                      Full Name
                    </label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                      Email Address
                    </label>
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                    Mobile Phone
                  </label>
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+1 (212) 555-0148"
                    className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                    Kitchen Notes / Allergies
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Course pacing preferences or allergies..."
                    className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-[#F8F6F0] border border-[#242722]/12 p-6 sm:p-8 space-y-4">
                <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  3. Payment Selection
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: "card", label: "Credit / Debit", icon: CreditCard },
                    { id: "apple_pay", label: "Apple Pay", icon: Smartphone },
                    { id: "pay_at_table", label: "Pay at Table", icon: Utensils },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <button
                        type="button"
                        key={pm.id}
                        onClick={() =>
                          setPaymentMethod(
                            pm.id as "card" | "apple_pay" | "pay_at_table"
                          )
                        }
                        className={`p-4 border flex items-center gap-3 transition-colors cursor-pointer ${
                          paymentMethod === pm.id
                            ? "border-[#173D32] bg-[#173D32]/5 text-[#173D32]"
                            : "border-[#242722]/15 text-[#242722]/80 hover:border-[#B89B62]"
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#B89B62]" />
                        <span className="text-sm font-medium">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Bag Summary */}
            <div className="lg:col-span-5">
              <div className="bg-[#EAE4D8]/45 border border-[#242722]/12 p-6 sm:p-8 space-y-6 sticky top-28">
                <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  Order Summary
                </h2>

                <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                  {items.map(({ menuItem, quantity }) => (
                    <div
                      key={menuItem.id}
                      className="flex gap-4 pb-4 border-b border-[#242722]/10"
                    >
                      <img
                        src={menuItem.imageUrl}
                        alt={menuItem.name}
                        className="w-16 h-16 object-cover bg-[#EAE4D8] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between gap-2">
                          <h4 className="font-editorial text-lg font-semibold text-[#242722] truncate">
                            {menuItem.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeItem(menuItem.id)}
                            className="text-[#242722]/40 hover:text-[#8B3A3A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center border border-[#242722]/20 bg-[#F8F6F0]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(menuItem.id, quantity - 1)
                              }
                              className="px-2 py-1 hover:bg-[#EAE4D8] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(menuItem.id, quantity + 1)
                              }
                              className="px-2 py-1 hover:bg-[#EAE4D8] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#173D32] tabular-nums">
                            {formatCurrencyExact(menuItem.priceCents * quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 text-sm pt-2">
                  <div className="flex justify-between text-[#242722]/75">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatCurrencyExact(subtotalCents)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#242722]/75">
                    <span>Hospitality Tax (8.5%)</span>
                    <span className="tabular-nums">
                      {formatCurrencyExact(taxCents)}
                    </span>
                  </div>
                  {serviceFeeCents > 0 && (
                    <div className="flex justify-between text-[#242722]/75">
                      <span>White-Glove Courier</span>
                      <span className="tabular-nums">
                        {formatCurrencyExact(serviceFeeCents)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-semibold text-[#173D32] pt-3 border-t border-[#242722]/15">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {formatCurrencyExact(totalCents)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.22em] font-medium hover:bg-[#102B23] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? "Submitting to Kitchen..."
                    : `Complete Order — ${formatCurrencyExact(totalCents)}`}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
