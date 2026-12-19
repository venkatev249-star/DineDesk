import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, UtensilsCrossed, Calendar, ShoppingBag, Eye } from "lucide-react";
import { apiFetch, type MenuItemDTO } from "../lib/api";
import { formatCurrencyExact } from "../lib/format";
import { useCart } from "../context/CartContext";
import { DishDetailModal } from "../components/DishDetailModal";

export function HomePage() {
  const [featured, setFeatured] = useState<MenuItemDTO[]>([]);
  const [selectedDish, setSelectedDish] = useState<MenuItemDTO | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    apiFetch<{ items: MenuItemDTO[] }>("/api/menu")
      .then((res) => {
        const picks = res.items.filter((i) => i.featured).slice(0, 6);
        setFeatured(picks.length > 0 ? picks : res.items.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Split-Screen Editorial Hero */}
      <section className="relative bg-[#F8F6F0] border-b border-[#242722]/10 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-5rem)]">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-14 lg:py-20 animate-fade-up">
            <div className="space-y-8 my-auto">
              <div className="inline-flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B89B62]" />
                <span className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
                  Fine Dining · SoHo, New York
                </span>
              </div>

              <h1 className="font-editorial text-5xl sm:text-6xl xl:text-[68px] font-medium text-[#173D32] leading-[1.04] tracking-[-0.01em]">
                Exceptional Dining,{" "}
                <span className="italic font-normal text-[#242722]">
                  Crafted Around You.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#242722]/75 leading-relaxed max-w-lg font-light">
                An intimate sanctuary of seasonal gastronomy, wood-fired precision,
                and gracious hospitality—whether seated in our candlelit salon or
                curated for your table at home.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#102B23] transition-all duration-300"
                >
                  Explore Our Menu
                  <ArrowRight className="w-4 h-4 text-[#B89B62]" />
                </Link>

                <Link
                  to="/reservations"
                  className="inline-flex items-center gap-3 px-7 py-4 border border-[#173D32]/35 text-[#173D32] text-xs uppercase tracking-[0.2em] font-medium hover:border-[#173D32] hover:bg-[#EAE4D8]/60 transition-all duration-300"
                >
                  Reserve Your Table
                </Link>
              </div>
            </div>

            {/* Subtle Footer Metadata inside Hero */}
            <div className="pt-12 mt-10 border-t border-[#242722]/10 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                  Service
                </p>
                <p className="mt-1 text-[#242722]/80">Tue – Sun Evenings</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                  Culinary Style
                </p>
                <p className="mt-1 text-[#242722]/80">Seasonal Tasting</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#B89B62] font-semibold">
                  Private Salon
                </p>
                <p className="mt-1 text-[#242722]/80">Up to 20 Guests</p>
              </div>
            </div>
          </div>

          {/* Right Large Photography Column */}
          <div className="lg:col-span-6 relative min-h-[420px] lg:min-h-full bg-[#173D32] animate-fade-in">
            <img
              src="/images/hero-dining.jpg"
              alt="DineDesk main dining salon with forest green velvet banquettes and warm candlelight"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#242722]/55 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#242722]/15 lg:via-transparent lg:to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 sm:left-8 sm:right-auto sm:max-w-xs bg-[#F8F6F0]/95 backdrop-blur-md p-5 border border-[#B89B62]/30 shadow-lg">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
                Autumn / Winter Salon
              </p>
              <p className="font-editorial text-xl text-[#173D32] mt-1 leading-snug">
                Live fire, coastal shellfish &amp; aged cellar pairings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Pillars Strip */}
      <section className="bg-[#EAE4D8]/55 border-b border-[#242722]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full border border-[#B89B62]/60 flex items-center justify-center shrink-0 text-[#173D32]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#173D32]">
                Provenance First
              </h3>
              <p className="text-sm text-[#242722]/75 mt-1 leading-relaxed">
                Line-caught seafood, dry-aged heritage cuts, and biodynamic
                produce harvested daily.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full border border-[#B89B62]/60 flex items-center justify-center shrink-0 text-[#173D32]">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#173D32]">
                Bespoke Ordering
              </h3>
              <p className="text-sm text-[#242722]/75 mt-1 leading-relaxed">
                Dine-in table service, concierge pickup, or white-glove
                delivery tracked live from kitchen to table.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full border border-[#B89B62]/60 flex items-center justify-center shrink-0 text-[#173D32]">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-editorial text-xl font-semibold text-[#173D32]">
                Tailored Hospitality
              </h3>
              <p className="text-sm text-[#242722]/75 mt-1 leading-relaxed">
                Select your seating ambiance—from our open Chef&apos;s Counter to
                our candlelit Private Salon.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Culinary Collection */}
      <section className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
              Curated Signatures
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-[#173D32]">
              From the Seasonal Atelier
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#173D32] font-semibold border-b border-[#B89B62] pb-1.5 hover:text-[#B89B62] transition-colors self-start md:self-auto"
          >
            View Full Collection
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {featured.map((dish) => (
            <article
              key={dish.id}
              className="group flex flex-col bg-[#F8F6F0] border border-[#242722]/10 hover:border-[#B89B62]/60 transition-all duration-300"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EAE4D8]">
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                  {dish.dietaryLabels.slice(0, 2).map((label) => (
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
                  <h3 className="font-editorial text-2xl font-semibold text-[#242722] mt-2 group-hover:text-[#173D32] transition-colors">
                    {dish.name}
                  </h3>
                  <p className="text-sm text-[#242722]/70 mt-2 leading-relaxed line-clamp-2">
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
                    Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Culinary Philosophy Split Section */}
      <section className="bg-[#173D32] text-[#F8F6F0]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-[560px]">
            <img
              src="/images/philosophy-chef.jpg"
              alt="Executive Chef plating seasonal tasting course"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 px-6 sm:px-10 lg:px-16 py-16 lg:py-24 flex flex-col justify-center space-y-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
              Culinary Philosophy
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-tight">
              Precision Guided by{" "}
              <span className="italic font-normal text-[#EAE4D8]">
                Patience &amp; Craft.
              </span>
            </h2>
            <p className="text-base text-[#EAE4D8]/80 leading-relaxed">
              Under Executive Chef Laurent Moreau, every course at DineDesk
              begins with direct relationships—coastal day-boat fishermen,
              Hudson Valley organic growers, and small-estate vintners. Our
              kitchen pairs French classical discipline with quiet contemporary
              restraint.
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-3 px-7 py-3.5 border border-[#B89B62] text-[#F8F6F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#B89B62] hover:text-[#242722] transition-colors duration-300"
              >
                Discover Our Story
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Reservations Editorial Feature */}
      <section className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="bg-[#EAE4D8]/70 border border-[#242722]/12 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
              Table Atelier
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium text-[#173D32] leading-tight">
              An Evening Set in Warm Candlelight
            </h2>
            <p className="text-sm sm:text-base text-[#242722]/75 leading-relaxed">
              Reserve your preferred dining sanctuary—from intimate two-top
              banquettes in the Main Dining Room to front-row seats at our open
              Chef&apos;s Counter or Private Salon gatherings.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/reservations"
                className="inline-flex items-center gap-3 px-7 py-4 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#102B23] transition-colors"
              >
                Reserve Your Table
                <ArrowRight className="w-4 h-4 text-[#B89B62]" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[460px]">
            <img
              src="/images/reservations-salon.jpg"
              alt="Intimate candlelit table setting at DineDesk"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <DishDetailModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
      />
    </div>
  );
}
