import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Menu as MenuIcon,
  X,
  User,
  ChefHat,
  BarChart3,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/reservations", label: "Reservations" },
  { to: "/orders", label: "Orders" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount, openBag } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setAccountMenuOpen(false);
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F6F0]/95 backdrop-blur-md border-b border-[#242722]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-20">
          {/* Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-3 group focus:outline-none"
          >
            <span className="w-8 h-8 rounded-full border border-[#B89B62] flex items-center justify-center text-[#173D32] font-editorial text-lg font-semibold tracking-tight group-hover:bg-[#173D32] group-hover:text-[#F8F6F0] transition-colors duration-300">
              D
            </span>
            <div className="flex flex-col">
              <span className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-[0.06em] text-[#173D32] leading-none">
                DineDesk
              </span>
              <span className="text-[9px] uppercase tracking-[0.28em] text-[#B89B62] mt-1">
                Culinary Atelier
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `relative py-1 text-[13px] tracking-[0.12em] uppercase transition-colors duration-300 ${
                    isActive
                      ? "text-[#173D32] font-semibold"
                      : "text-[#242722]/75 hover:text-[#173D32]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B89B62] transition-transform duration-300 origin-left ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-5">
            {/* Account / Sign In */}
            <div className="hidden sm:block relative" ref={dropdownRef}>
              {user ? (
                <div>
                  <button
                    onClick={() => setAccountMenuOpen((o) => !o)}
                    className="flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium text-[#242722] border border-[#242722]/15 rounded-full hover:border-[#B89B62] transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#173D32]" />
                    <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#242722]/60" />
                  </button>

                  {accountMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-[#F8F6F0] border border-[#242722]/15 shadow-xl py-2 z-50 animate-fade-in">
                      <div className="px-4 py-2.5 border-b border-[#242722]/10">
                        <p className="text-sm font-medium text-[#242722] truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#B89B62] mt-0.5">
                          {user.role} account
                        </p>
                      </div>

                      <Link
                        to="/dashboard"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#242722] hover:bg-[#EAE4D8]/60 transition-colors"
                      >
                        <User className="w-4 h-4 text-[#173D32]" />
                        Customer Dashboard
                      </Link>

                      {(user.role === "kitchen" || user.role === "admin") && (
                        <Link
                          to="/kitchen"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#242722] hover:bg-[#EAE4D8]/60 transition-colors"
                        >
                          <ChefHat className="w-4 h-4 text-[#173D32]" />
                          Kitchen Display
                        </Link>
                      )}

                      {user.role === "admin" && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#242722] hover:bg-[#EAE4D8]/60 transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-[#173D32]" />
                          Admin Console
                        </Link>
                      )}

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#8B3A3A] hover:bg-[#EAE4D8]/60 transition-colors border-t border-[#242722]/10 mt-1 cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="text-[13px] tracking-[0.12em] uppercase text-[#242722] hover:text-[#173D32] font-medium px-3 py-2 transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Shopping Bag Button */}
            <button
              onClick={openBag}
              aria-label="Open Shopping Bag"
              className="relative flex items-center gap-2 px-3.5 py-2 bg-[#173D32] text-[#F8F6F0] rounded-full hover:bg-[#102B23] transition-colors duration-300 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#B89B62]" />
              <span className="hidden sm:inline text-[12px] tracking-[0.1em] uppercase font-medium">
                Bag
              </span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-semibold bg-[#B89B62] text-[#242722] rounded-full tabular-nums">
                {itemCount}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 text-[#242722] hover:text-[#173D32] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <MenuIcon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#F8F6F0] border-t border-[#242722]/10 animate-fade-in">
          <div className="px-6 py-6 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block py-3 text-sm tracking-[0.15em] uppercase border-b border-[#242722]/8 ${
                    isActive
                      ? "text-[#173D32] font-semibold"
                      : "text-[#242722]/80"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-4 space-y-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 text-sm font-medium text-[#173D32]"
                  >
                    Customer Dashboard ({user.name})
                  </Link>
                  {(user.role === "kitchen" || user.role === "admin") && (
                    <Link
                      to="/kitchen"
                      onClick={() => setMobileOpen(false)}
                      className="block py-2.5 text-sm font-medium text-[#173D32]"
                    >
                      Kitchen Display
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block py-2.5 text-sm font-medium text-[#173D32]"
                    >
                      Admin Console
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="block py-2.5 text-sm font-medium text-[#8B3A3A]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="inline-block mt-2 px-5 py-2.5 border border-[#173D32] text-[#173D32] text-xs uppercase tracking-[0.16em] font-medium"
                >
                  Sign In / Join Atelier
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
