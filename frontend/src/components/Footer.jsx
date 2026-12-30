import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div>
          <div className="brand footer-brand">
            <span className="brand-icon" aria-hidden="true">🔧</span>
            <span className="brand-text">
              AutoCare <span>Hub</span>
            </span>
          </div>
          <p className="footer-desc">
            Reliable bike and car maintenance with easy online booking, real-time status tracking, and trusted mechanics.
          </p>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/book-service">Book Service</Link>
          <Link to="/my-bookings">My Bookings</Link>
          <Link to="/login">Customer &amp; Admin Login</Link>
        </div>

        <div className="footer-links">
          <h4>Service Hours</h4>
          <span>Mon – Sat: 8:30 AM – 7:30 PM</span>
          <span>Sunday: 9:30 AM – 4:00 PM</span>
          <span>Support: support@autocarehub.local</span>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          © {new Date().getFullYear()} AutoCare Hub — Vehicle Service Booking System. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
