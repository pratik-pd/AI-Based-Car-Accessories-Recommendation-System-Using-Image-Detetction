import { useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, LayoutDashboard, Car, Scan, Shield, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [cart, setCart] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const updateCart = () => {
      const data = JSON.parse(localStorage.getItem("cart")) || [];
      setCart(data);
    };
    updateCart();
    window.addEventListener("storage", updateCart);

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    // Close dropdown on outside click
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("storage", updateCart);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const logoutUser = () => {
    localStorage.clear();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user?.user?.role === "admin";
  const userName = user?.user?.name || "User";
  const userEmail = user?.user?.email || "";

  const initials = userName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass-dark border-b border-white/8 shadow-2xl"
          : "bg-gradient-to-b from-black/60 to-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 py-4 flex justify-between items-center">

        {/* BRAND */}
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => navigate("/home")}
        >
          <div className="w-10 h-10 rounded-xl glass-orange flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <Car className="text-orange-400" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-black text-white leading-none">
              AI Vehicle
              <span className="gradient-text-orange ml-1">Analyzer</span>
            </h1>
            <p className="text-[10px] text-gray-500 leading-none mt-0.5">Yolo8s.pt Powered</p>
          </div>
        </div>

        {/* NAV LINKS */}
        <div className="hidden md:flex items-center gap-1">
          <button
            onClick={() => navigate("/detect")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
              isActive("/detect")
                ? "bg-orange-500/15 text-orange-400 border border-orange-500/30"
                : "text-gray-400 hover:text-white hover:bg-white/6"
            }`}
          >
            <Scan size={16} />
            Scan Vehicle
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
              isActive("/dashboard")
                ? "bg-orange-500/15 text-orange-400 border border-orange-500/30"
                : "text-gray-400 hover:text-white hover:bg-white/6"
            }`}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>

          {isAdmin && (
            <button
              id="nav-admin-btn"
              onClick={() => navigate("/admin/dashboard")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${
                location.pathname.startsWith("/admin")
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                  : "text-orange-400 border border-orange-500/20 hover:bg-orange-500/10"
              }`}
            >
              <Shield size={16} />
              Admin Panel
            </button>
          )}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-3">

          {/* CART */}
          <button
            id="nav-cart-btn"
            onClick={() => navigate("/cart")}
            className="relative p-2.5 rounded-xl glass hover:border-orange-500/40 transition-all duration-300 group"
          >
            <ShoppingCart size={20} className="text-gray-400 group-hover:text-orange-400 transition" />
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-pulse-glow">
                {cart.length}
              </span>
            )}
          </button>

          {/* PROFILE AVATAR DROPDOWN */}
          <div className="relative" ref={dropdownRef}>
            <button
              id="nav-profile-btn"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className={`flex items-center gap-2 pl-1 pr-3 py-1 rounded-2xl transition-all duration-300 border ${
                dropdownOpen || isActive("/profile")
                  ? "glass-orange border-orange-500/40"
                  : "glass border-white/10 hover:border-orange-500/30"
              }`}
            >
              {/* Avatar circle */}
              <div className="w-8 h-8 rounded-xl glass-orange flex items-center justify-center text-sm font-black text-orange-400 border border-orange-500/30 flex-shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-white text-xs font-bold leading-tight max-w-[90px] truncate">{userName}</p>
                <p className="text-gray-500 text-[10px] leading-tight max-w-[90px] truncate">{userEmail}</p>
              </div>
              <ChevronDown
                size={14}
                className={`text-gray-400 transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-52 glass-dark rounded-[18px] border border-white/10 shadow-2xl overflow-hidden animate-fade-in-up z-50">
                {/* user info header */}
                <div className="px-4 py-3 border-b border-white/8">
                  <p className="text-white text-sm font-bold truncate">{userName}</p>
                  <p className="text-gray-500 text-xs truncate">{userEmail}</p>
                </div>

                {/* menu items */}
                <div className="py-1.5">
                  <button
                    onClick={() => { navigate("/profile"); setDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/6 transition-all duration-200"
                  >
                    <span className="w-7 h-7 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
                    </span>
                    My Profile
                  </button>

                  <button
                    onClick={() => { navigate("/dashboard"); setDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/6 transition-all duration-200"
                  >
                    <span className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
                    </span>
                    Dashboard
                  </button>

                  <button
                    onClick={() => { navigate("/cart"); setDropdownOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/6 transition-all duration-200"
                  >
                    <span className="w-7 h-7 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400 flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                    </span>
                    My Orders
                  </button>
                </div>

                {/* divider */}
                <div className="h-px bg-white/8 mx-3" />

                {/* logout */}
                <div className="py-1.5">
                  <button
                    id="nav-logout-btn"
                    onClick={logoutUser}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/8 transition-all duration-200"
                  >
                    <span className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400 flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                    </span>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;