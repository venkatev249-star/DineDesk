import { Link } from "react-router-dom";
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatCurrencyExact } from "../lib/format";

export function CartDrawer() {
  const {
    items,
    isBagOpen,
    closeBag,
    updateQuantity,
    removeItem,
    subtotalCents,
  } = useCart();

  if (!isBagOpen) return null;

  const estimatedTaxCents = Math.round(subtotalCents * 0.085);
  const estimatedTotalCents = subtotalCents + estimatedTaxCents;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={closeBag}
        className="fixed inset-0 bg-[#242722]/50 backdrop-blur-xs animate-fade-in"
      />
      <aside className="relative w-full max-w-md bg-[#F8F6F0] h-full shadow-2xl flex flex-col border-l border-[#242722]/15 z-10 animate-fade-in">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#242722]/12 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
              Your Selection
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#173D32]">
              Shopping Bag
            </h2>
          </div>
          <button
            onClick={closeBag}
            aria-label="Close bag"
            className="p-2 rounded-full hover:bg-[#EAE4D8] text-[#242722] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#EAE4D8] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#173D32]" />
              </div>
              <h3 className="font-editorial text-2xl text-[#242722] mb-2">
                Your Bag is Empty
              </h3>
              <p className="text-sm text-[#242722]/65 max-w-xs mb-6">
                Explore our seasonal culinary collection to begin curating your
                dining experience.
              </p>
              <Link
                to="/menu"
                onClick={closeBag}
                className="px-6 py-3 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#102B23] transition-colors"
              >
                Explore Our Menu
              </Link>
            </div>
          ) : (
            items.map(({ menuItem, quantity }) => (
              <div
                key={menuItem.id}
                className="flex gap-4 pb-5 border-b border-[#242722]/10"
              >
                <img
                  src={menuItem.imageUrl}
                  alt={menuItem.name}
                  className="w-20 h-24 object-cover bg-[#EAE4D8] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-editorial text-lg font-semibold text-[#242722] leading-snug">
                        {menuItem.name}
                      </h4>
                      <button
                        onClick={() => removeItem(menuItem.id)}
                        aria-label={`Remove ${menuItem.name}`}
                        className="text-[#242722]/40 hover:text-[#8B3A3A] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#242722]/60 mt-0.5">
                      {menuItem.category}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#242722]/20 bg-[#F8F6F0]">
                      <button
                        onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                        className="px-2.5 py-1 hover:bg-[#EAE4D8] transition-colors cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-medium tabular-nums">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                        className="px-2.5 py-1 hover:bg-[#EAE4D8] transition-colors cursor-pointer"
                        aria-label="Increase quantity"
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
            ))
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="p-6 bg-[#EAE4D8]/60 border-t border-[#242722]/12 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#242722]/75">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatCurrencyExact(subtotalCents)}
                </span>
              </div>
              <div className="flex justify-between text-[#242722]/75">
                <span>Estimated Hospitality Tax (8.5%)</span>
                <span className="tabular-nums">
                  {formatCurrencyExact(estimatedTaxCents)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#173D32] pt-2 border-t border-[#242722]/12">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  {formatCurrencyExact(estimatedTotalCents)}
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              onClick={closeBag}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4 text-[#B89B62]" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
