import React from "react";
import { Link } from "react-router-dom";
import heroImage from "../assets/hero-service.jpg";

const SERVICES = [
  {
    icon: "🛠️",
    title: "General Service",
    description: "Complete multi-point inspection, tuning, and preventive maintenance for bikes and cars.",
  },
  {
    icon: "🛢️",
    title: "Oil Change",
    description: "High-grade engine oil and filter replacement to keep your engine smooth and efficient.",
  },
  {
    icon: "⚙️",
    title: "Engine Repair",
    description: "Accurate diagnostics and skilled repair for overheating, noise, and performance issues.",
  },
  {
    icon: "💧",
    title: "Water Wash",
    description: "Thorough exterior foam wash, underbody cleaning, and sparkling finish.",
  },
  {
    icon: "🛑",
    title: "Brake Repair",
    description: "Brake pad, disc, drum, and fluid checks so you stay safe on every ride.",
  },
  {
    icon: "🔋",
    title: "Battery Check",
    description: "Voltage testing, terminal cleaning, charging checks, and battery replacement support.",
  },
];

export default function HomePage({ user }) {
  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">Trusted Bike &amp; Car Service Center</span>
            <h1>
              Fast, Reliable <span>Vehicle Service</span> Booking Online
            </h1>
            <p>
              Schedule your bike or car maintenance in minutes, track every step from Pending to Completed, and keep your vehicle running like new.
            </p>
            <div className="hero-cta">
              <Link to={user ? "/book-service" : "/register"} className="btn btn-primary btn-lg">
                Book a Service
              </Link>
              <Link to={user ? (user.is_admin ? "/admin-dashboard" : "/my-bookings") : "/login"} className="btn btn-outline btn-lg">
                {user ? (user.is_admin ? "Admin Dashboard" : "My Bookings") : "Customer Login"}
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <strong>6+</strong>
                <span>Core Services</span>
              </div>
              <div className="hero-stat">
                <strong>Bikes &amp; Cars</strong>
                <span>All Major Brands</span>
              </div>
              <div className="hero-stat">
                <strong>Live Status</strong>
                <span>Easy Tracking</span>
              </div>
            </div>
          </div>

          <div className="hero-image-card">
            <img src={heroImage} alt="Modern automotive workshop servicing a car and motorcycle" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Our Vehicle Services</h2>
            <p>Professional care for both two-wheelers and four-wheelers with transparent booking.</p>
          </div>
          <div className="services-grid">
            {SERVICES.map((service) => (
              <div className="service-card" key={service.title}>
                <div className="service-icon" aria-hidden="true">
                  {service.icon}
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#ffffff", borderTop: "1px solid #e2e8f0", borderBottom: "1px solid #e2e8f0" }}>
        <div className="container">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Three simple steps to get your vehicle serviced without waiting in line.</p>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Create Your Account</h3>
              <p>Register in seconds with your Gmail address and phone number.</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Choose Service &amp; Date</h3>
              <p>Select Bike or Car, pick your service type, and choose your preferred date.</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Track Status Live</h3>
              <p>Follow your booking from Pending and Confirmed to In Progress and Completed.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <h2>Ready to Give Your Vehicle the Care It Deserves?</h2>
            <p>Book online now and receive prompt confirmation from our service team.</p>
            <Link to={user ? "/book-service" : "/register"} className="btn btn-white btn-lg">
              {user ? "Book Now" : "Get Started Free"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
