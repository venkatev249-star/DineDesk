import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="bg-[#173D32] text-[#F8F6F0] border-t border-[#B89B62]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full border border-[#B89B62] flex items-center justify-center text-[#B89B62] font-editorial text-lg font-semibold">
                D
              </span>
              <span className="font-editorial text-2xl font-semibold tracking-[0.06em]">
                DineDesk
              </span>
            </div>
            <p className="text-sm text-[#EAE4D8]/80 leading-relaxed max-w-xs">
              Modern fine dining, curated culinary ordering, and private table
              hospitality crafted around seasonal provenance.
            </p>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B89B62]">
              New York · Michelin Guide Selected
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B89B62] mb-5 font-sans font-semibold">
              Experience
            </h4>
            <ul className="space-y-3 text-sm text-[#EAE4D8]/85">
              <li>
                <Link to="/menu" className="hover:text-[#B89B62] transition-colors">
                  Culinary Collection
                </Link>
              </li>
              <li>
                <Link
                  to="/reservations"
                  className="hover:text-[#B89B62] transition-colors"
                >
                  Table Reservations
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#B89B62] transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#B89B62] transition-colors">
                  Our Philosophy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#B89B62] transition-colors">
                  Private Events & Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Hours & Address */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B89B62] mb-5 font-sans font-semibold">
              Salon & Hours
            </h4>
            <div className="space-y-3 text-sm text-[#EAE4D8]/85">
              <p>
                418 Mercer Street, SoHo
                <br />
                New York, NY 10013
              </p>
              <p className="text-[#EAE4D8]/70">
                Tue – Thu: 5:30 PM – 10:30 PM
                <br />
                Fri – Sun: 5:00 PM – 11:30 PM
              </p>
              <p className="text-[#B89B62]">concierge@dinedesk.com</p>
            </div>
          </div>

          {/* Guest & Staff Portals */}
          <div>
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B89B62] mb-5 font-sans font-semibold">
              Atelier Portals
            </h4>
            <ul className="space-y-3 text-sm text-[#EAE4D8]/85">
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-[#B89B62] transition-colors"
                >
                  Guest Account
                </Link>
              </li>
              <li>
                <Link to="/kitchen" className="hover:text-[#B89B62] transition-colors">
                  Kitchen Display System
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#B89B62] transition-colors">
                  Management Console
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#B89B62] transition-colors">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#EAE4D8]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EAE4D8]/60">
          <p>© {new Date().getFullYear()} DineDesk Hospitality Group. All rights reserved.</p>
          <p className="tracking-[0.14em] uppercase text-[10px]">
            Crafted for Exceptional Dining
          </p>
        </div>
      </div>
    </footer>
  );
}
