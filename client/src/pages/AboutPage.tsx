import { Link } from "react-router-dom";
import { ArrowRight, Award, Flame, Wine } from "lucide-react";

export function AboutPage() {
  return (
    <div className="bg-[#F8F6F0]">
      {/* Hero */}
      <section className="bg-[#173D32] text-[#F8F6F0] py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-5">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B89B62] font-semibold">
            Our Heritage &amp; Atelier
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium leading-tight">
            Where Classical Craft Meets Quiet Contemporary Warmth
          </h1>
          <p className="text-base text-[#EAE4D8]/80 max-w-2xl mx-auto leading-relaxed">
            Founded in SoHo, New York, DineDesk brings together Michelin-trained
            culinary discipline, architectural calm, and seamless modern dining.
          </p>
        </div>
      </section>

      {/* Story Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <img
            src="/images/philosophy-chef.jpg"
            alt="Executive Chef Laurent Moreau plating at DineDesk"
            className="w-full aspect-[4/5] object-cover border border-[#242722]/10"
          />
        </div>
        <div className="lg:col-span-6 space-y-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#B89B62] font-semibold">
            Executive Chef · Laurent Moreau
          </p>
          <h2 className="font-editorial text-4xl font-medium text-[#173D32] leading-tight">
            Guided by Seasonality, Restraint &amp; Provenance
          </h2>
          <p className="text-base text-[#242722]/80 leading-relaxed">
            After fifteen years leading kitchens across Lyon, Kyoto, and
            Manhattan, Chef Laurent Moreau envisioned DineDesk as a dining room
            free from pretension—focused instead on extraordinary ingredients
            treated with reverence.
          </p>
          <p className="text-base text-[#242722]/80 leading-relaxed">
            Every morning begins with deliveries from our partner farms in the
            Hudson Valley and coastal day-boats. Our stocks simmer for thirty-six
            hours, pastries are laminated before dawn, and our cellar houses over
            four hundred biodynamic vintages.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#242722]/12">
            <div>
              <Flame className="w-5 h-5 text-[#B89B62] mb-2" />
              <h3 className="font-editorial text-xl font-semibold text-[#173D32]">
                Binchotan Fire
              </h3>
              <p className="text-xs text-[#242722]/70 mt-1">
                White-oak charcoal searing for pure aromatic depth.
              </p>
            </div>
            <div>
              <Wine className="w-5 h-5 text-[#B89B62] mb-2" />
              <h3 className="font-editorial text-xl font-semibold text-[#173D32]">
                420+ Cellar Labels
              </h3>
              <p className="text-xs text-[#242722]/70 mt-1">
                Curated Old World and coastal grower vintages.
              </p>
            </div>
            <div>
              <Award className="w-5 h-5 text-[#B89B62] mb-2" />
              <h3 className="font-editorial text-xl font-semibold text-[#173D32]">
                Michelin Selected
              </h3>
              <p className="text-xs text-[#242722]/70 mt-1">
                Honored for culinary consistency and hospitality.
              </p>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap gap-4">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] transition-colors"
            >
              Explore the Menu
              <ArrowRight className="w-4 h-4 text-[#B89B62]" />
            </Link>
            <Link
              to="/reservations"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#173D32] text-[#173D32] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#EAE4D8] transition-colors"
            >
              Book a Table
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
