import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const navLinkClass = (active) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
      active
        ? "bg-white/15 text-white shadow-sm"
        : "text-slate-300 hover:text-white hover:bg-white/10"
    }`;

  const mobileLinkClass = (active) =>
    `block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      active
        ? "bg-blue-600/25 text-white border border-blue-500/30"
        : "text-slate-300 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-white/10 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link
              to="/"
              className="flex items-center gap-2.5 group"
              onClick={closeMobileMenu}
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-500/25 transition-transform group-hover:scale-105">
                <svg
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M3 18h18M12 3l9 5H3l9-5z"
                  />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                Secure<span className="text-sky-400">Bank</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-1.5">
              <Link
                to="/"
                className={navLinkClass(isActive("/") || isActive("/home"))}
              >
                Home
              </Link>

              {!user ? (
                <>
                  <Link
                    to="/login"
                    className={navLinkClass(isActive("/login"))}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className={`ml-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
                      isActive("/register")
                        ? "bg-blue-500 text-white"
                        : "bg-blue-600 text-white hover:bg-blue-500 shadow-sm shadow-blue-600/30"
                    }`}
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  {user.role === "admin" ? (
                    <Link
                      to="/admin"
                      className={navLinkClass(isActive("/admin"))}
                    >
                      Admin Panel
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      className={navLinkClass(isActive("/dashboard"))}
                    >
                      Dashboard
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Desktop User Info & Logout */}
          {user && (
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 pl-2 pr-3.5 py-1">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-bold uppercase text-white">
                  {user.username?.slice(0, 2) || "U"}
                </span>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-white">{user.username}</span>
                  <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                    {user.role}
                  </span>
                </div>
              </div>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500 hover:text-white"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          )}

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white focus:outline-none"
            >
              {isMobileMenuOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4 pt-2 border-t border-white/10">
            <div className="space-y-1.5">
              <Link
                to="/"
                onClick={closeMobileMenu}
                className={mobileLinkClass(isActive("/") || isActive("/home"))}
              >
                Home
              </Link>

              {!user ? (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className={mobileLinkClass(isActive("/login"))}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className={mobileLinkClass(isActive("/register"))}
                  >
                    Register
                  </Link>
                </>
              ) : (
                <>
                  {user.role === "admin" ? (
                    <Link
                      to="/admin"
                      onClick={closeMobileMenu}
                      className={mobileLinkClass(isActive("/admin"))}
                    >
                      Admin Panel
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      onClick={closeMobileMenu}
                      className={mobileLinkClass(isActive("/dashboard"))}
                    >
                      Dashboard
                    </Link>
                  )}

                  {/* Mobile User Info */}
                  <div className="mt-3 pt-3 border-t border-white/10 px-3.5 py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-xs font-bold uppercase text-white">
                        {user.username?.slice(0, 2) || "U"}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-white">{user.username}</div>
                        <div className="text-xs text-slate-400 capitalize">{user.role}</div>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Logout */}
                  <button
                    onClick={() => {
                      logout();
                      closeMobileMenu();
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition mt-1"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
