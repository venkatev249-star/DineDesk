import { useState } from "react";
import { X, Clock, Wine, AlertCircle, Plus, Minus, ShoppingBag } from "lucide-react";
import type { MenuItemDTO } from "../lib/api";
import { formatCurrencyExact } from "../lib/format";
import { useCart } from "../context/CartContext";

interface DishDetailModalProps {
  dish: MenuItemDTO | null;
  onClose: () => void;
}

export function DishDetailModal({ dish, onClose }: DishDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  if (!dish) return null;

  const handleAdd = () => {
    addItem(dish, quantity);
    setQuantity(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#242722]/65 backdrop-blur-xs animate-fade-in"
      />
      <div className="relative bg-[#F8F6F0] max-w-4xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 shadow-2xl border border-[#242722]/15 z-10 animate-fade-up">
        <button
          onClick={onClose}
          aria-label="Close dish details"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[#F8F6F0]/90 border border-[#242722]/15 flex items-center justify-center text-[#242722] hover:bg-[#173D32] hover:text-[#F8F6F0] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Image */}
        <div className="relative min-h-[280px] md:min-h-[480px] bg-[#EAE4D8]">
          <img
            src={dish.imageUrl}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          {dish.featured && (
            <span className="absolute top-4 left-4 px-3 py-1 bg-[#173D32] text-[#B89B62] text-[10px] uppercase tracking-[0.2em] font-semibold">
              Chef&apos;s Signature
            </span>
          )}
        </div>

        {/* Details */}
        <div className="p-7 sm:p-9 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 pr-10">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                {dish.category}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[#242722]/65">
                <Clock className="w-3.5 h-3.5 text-[#B89B62]" />
                {dish.prepTimeMinutes} min prep
              </span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#173D32] leading-tight">
              {dish.name}
            </h2>

            <p className="text-xl font-medium text-[#242722] tabular-nums">
              {formatCurrencyExact(dish.priceCents)}
            </p>

            <p className="text-sm text-[#242722]/80 leading-relaxed">
              {dish.description}
            </p>

            {dish.dietaryLabels.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {dish.dietaryLabels.map((label) => (
                  <span
                    key={label}
                    className="px-2.5 py-1 bg-[#EAE4D8] text-[#173D32] text-[10px] uppercase tracking-[0.14em] font-medium"
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-[#242722]/10 space-y-3">
              {dish.tastingNotes && (
                <div>
                  <h4 className="text-[10px] uppercase tracking-[0.18em] text-[#242722]/55 font-semibold mb-1">
                    Tasting Notes
                  </h4>
                  <p className="text-xs text-[#242722]/80 leading-relaxed">
                    {dish.tastingNotes}
                  </p>
                </div>
              )}

              {dish.pairingSuggestion && (
                <div className="flex items-start gap-2.5 bg-[#EAE4D8]/60 p-3">
                  <Wine className="w-4 h-4 text-[#B89B62] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#173D32] font-semibold">
                      Sommelier Pairing
                    </p>
                    <p className="text-xs text-[#242722]/80 mt-0.5">
                      {dish.pairingSuggestion}
                    </p>
                  </div>
                </div>
              )}

              {dish.allergens && (
                <div className="flex items-center gap-2 text-xs text-[#242722]/65">
                  <AlertCircle className="w-3.5 h-3.5 text-[#B89B62]" />
                  <span>Allergens: {dish.allergens}</span>
                </div>
              )}
            </div>
          </div>

          {/* Add to Bag Controls */}
          <div className="pt-4 border-t border-[#242722]/10 flex items-center gap-4">
            <div className="inline-flex items-center border border-[#242722]/20 bg-[#F8F6F0]">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-3 hover:bg-[#EAE4D8] transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-4 text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="px-3.5 py-3 hover:bg-[#EAE4D8] transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={handleAdd}
              className="flex-1 flex items-center justify-center gap-2.5 py-3.5 px-6 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#B89B62]" />
              Add to Bag — {formatCurrencyExact(dish.priceCents * quantity)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
