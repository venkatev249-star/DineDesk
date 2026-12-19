import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, Eye, Sparkles, SlidersHorizontal } from "lucide-react";
import { apiFetch, type MenuItemDTO } from "../lib/api";
import { formatCurrencyExact } from "../lib/format";
import { useCart } from "../context/CartContext";
import { DishDetailModal } from "../components/DishDetailModal";

const CATEGORIES = [
  "All",
  "Tasting Plates",
  "Artisanal Mains",
  "Chef's Signatures",
  "Accompaniments",
  "Patisserie",
  "Cellar & Botanicals",
];

const DIETARY_FILTERS = ["All", "Signature", "Vegetarian", "Vegan", "Gluten-Free"];

export function MenuPage() {
  const [items, setItems] = useState<MenuItemDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dietary, setDietary] = useState("All");
  const [selectedDish, setSelectedDish] = useState<MenuItemDTO | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    apiFetch<{ items: MenuItemDTO[] }>("/api/menu")
      .then((res) => setItems(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featuredItems = useMemo(
    () => items.filter((item) => item.featured).slice(0, 3),
    [items]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const matchesDiet =
        dietary === "All" ||
        item.dietaryLabels.some(
          (l) => l.toLowerCase() === dietary.toLowerCase()
        );
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesDiet && matchesQuery;
    });
  }, [items, category, dietary, search]);

  return (
    <div className="min-h-screen bg-[#F8F6F0]">
      {/* Page Header */}
      <section className="bg-[#173D32] text-[#F8F6F0] py-16 lg:py-24 border-b border-[#B89B62]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B89B62] font-semibold">
            Seasonal Menu · Atelier Kitchen
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Discover Our Culinary Collection
          </h1>
          <p className="text-sm sm:text-base text-[#EAE4D8]/80 max-w-2xl mx-auto leading-relaxed">
            Each plate is prepared to order from peak-season ingredients.
            Available for salon dining, concierge pickup, or evening delivery.
          </p>
        </div>
      </section>

      {/* Chef's Featured Tasting Spotlight */}
      {featuredItems.length > 0 && (
        <section className="bg-[#EAE4D8]/50 border-b border-[#242722]/10 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-2.5 mb-8">
              <Sparkles className="w-4 h-4 text-[#B89B62]" />
              <h2 className="text-xs uppercase tracking-[0.22em] text-[#173D32] font-semibold">
                Featured Tonight by Executive Chef
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredItems.map((dish) => (
                <div
                  key={dish.id}
                  onClick={() => setSelectedDish(dish)}
                  className="group cursor-pointer bg-[#F8F6F0] border border-[#242722]/10 hover:border-[#B89B62] transition-colors flex items-center gap-4 p-3.5"
                >
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-24 h-24 object-cover shrink-0 bg-[#EAE4D8]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#B89B62] font-semibold">
                      {dish.category}
                    </p>
                    <h3 className="font-editorial text-xl font-semibold text-[#173D32] truncate mt-0.5">
                      {dish.name}
                    </h3>
                    <p className="text-sm font-medium text-[#242722] tabular-nums mt-1">
                      {formatCurrencyExact(dish.priceCents)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Search, Category & Dietary Filter Controls */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-md">
            <Search className="w-4 h-4 text-[#242722]/45 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes, ingredients, or courses..."
              className="w-full pl-11 pr-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm text-[#242722] placeholder:text-[#242722]/45 focus:outline-none focus:border-[#173D32]"
            />
          </div>

          {/* Dietary Filter Pills */}
          <div className="flex items-center flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#242722]/60 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#B89B62]" />
              Dietary:
            </span>
            {DIETARY_FILTERS.map((df) => (
              <button
                key={df}
                onClick={() => setDietary(df)}
                className={`px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                  dietary === df
                    ? "bg-[#173D32] text-[#F8F6F0] border-[#173D32]"
                    : "bg-transparent text-[#242722]/75 border-[#242722]/20 hover:border-[#B89B62]"
                }`}
              >
                {df}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#242722]/12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-2.5 text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer border-b-2 ${
                category === cat
                  ? "border-[#B89B62] text-[#173D32] font-semibold"
                  : "border-transparent text-[#242722]/65 hover:text-[#173D32]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Three-Column Food Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 pb-24">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[440px] bg-[#EAE4D8]/60 animate-pulse border border-[#242722]/10"
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 border border-[#242722]/10 bg-[#EAE4D8]/30">
            <h3 className="font-editorial text-3xl text-[#173D32]">
              No Dishes Match Your Filter
            </h3>
            <p className="text-sm text-[#242722]/70 mt-2 mb-6">
              Try clearing your search or selecting another culinary category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
                setDietary("All");
              }}
              className="px-6 py-3 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((dish) => (
              <article
                key={dish.id}
                className="group bg-[#F8F6F0] border border-[#242722]/12 hover:border-[#B89B62]/70 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE4D8]">
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                    {dish.dietaryLabels.map((label) => (
                      <span
                        key={label}
                        className="px-2.5 py-1 bg-[#F8F6F0]/95 text-[#173D32] text-[10px] uppercase tracking-[0.14em] font-medium"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                        {dish.category}
                      </span>
                      <span className="text-base font-semibold text-[#173D32] tabular-nums">
                        {formatCurrencyExact(dish.priceCents)}
                      </span>
                    </div>

                    <h3 className="font-editorial text-2xl font-semibold text-[#242722] mt-2 leading-snug">
                      {dish.name}
                    </h3>
                    <p className="text-sm text-[#242722]/70 mt-2 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#242722]/10 flex items-center gap-3">
                    <button
                      onClick={() => addItem(dish, 1)}
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#173D32] text-[#F8F6F0] text-[11px] uppercase tracking-[0.16em] font-medium hover:bg-[#102B23] transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#B89B62]" />
                      Add to Bag
                    </button>
                    <button
                      onClick={() => setSelectedDish(dish)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 border border-[#242722]/20 text-[#242722] text-[11px] uppercase tracking-[0.16em] font-medium hover:border-[#173D32] hover:text-[#173D32] transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <DishDetailModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </div>
  );
}
