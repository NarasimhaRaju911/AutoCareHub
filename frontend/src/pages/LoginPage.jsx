import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import { saveAuthSession } from "../services/auth";
import AlertMessage from "../components/AlertMessage";

export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success] = useState(location.state?.successMessage || "");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await api.post("/login/", formData);
      saveAuthSession(response.data.token, response.data.user);
      onAuthSuccess(response.data.user);
      if (response.data.user.is_admin) {
        navigate("/admin-dashboard");
      } else {
        navigate("/my-bookings");
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email/username or password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container auth-container">
        <div className="card">
          <h1 className="card-title">Welcome Back</h1>
          <p className="card-subtitle">Sign in as a Customer or Admin to continue.</p>

          <AlertMessage type="success" message={success} />
          <AlertMessage type="error" message={error} onClose={() => setError("")} />

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email or Admin Username</label>
              <input
                id="email"
                name="email"
                type="text"
                className="form-control"
                placeholder="you@gmail.com or admin"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-links-row">
              <span />
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Signing In..." : "Login"}
            </button>
          </form>

          <p className="auth-footer">
            New customer? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
