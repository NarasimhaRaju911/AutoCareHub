import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import { clearAuthSession } from "../services/auth";

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await api.post("/logout/");
    } catch {
      // Clear local session even if server token already expired
    }
    clearAuthSession();
    onLogout();
    setMenuOpen(false);
    navigate("/login");
  };

  const isActive = (path) => (location.pathname === path ? "nav-link active" : "nav-link");
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container nav-container">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon" aria-hidden="true">🔧</span>
          <span className="brand-text">
            AutoCare <span>Hub</span>
          </span>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <Link to="/" className={isActive("/")} onClick={closeMenu}>
            Home
          </Link>

          {user && !user.is_admin && (
            <>
              <Link to="/book-service" className={isActive("/book-service")} onClick={closeMenu}>
                Book Service
              </Link>
              <Link to="/my-bookings" className={isActive("/my-bookings")} onClick={closeMenu}>
                My Bookings
              </Link>
              <Link to="/profile" className={isActive("/profile")} onClick={closeMenu}>
                Profile
              </Link>
            </>
          )}

          {user && user.is_admin && (
            <>
              <Link to="/admin-dashboard" className={isActive("/admin-dashboard")} onClick={closeMenu}>
                Admin Dashboard
              </Link>
              <Link to="/profile" className={isActive("/profile")} onClick={closeMenu}>
                Profile
              </Link>
            </>
          )}

          {!user ? (
            <div className="nav-actions">
              <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                Register
              </Link>
            </div>
          ) : (
            <div className="nav-actions">
              <span className="nav-user">
                Hi, {user.full_name?.split(" ")[0] || user.username}
                {user.is_admin && <span className="role-chip">Admin</span>}
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
