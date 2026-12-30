import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import AlertMessage from "../components/AlertMessage";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || sessionStorage.getItem("resetEmail") || "";
  const resetToken = location.state?.resetToken || sessionStorage.getItem("resetToken") || "";

  const [formData, setFormData] = useState({
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !resetToken) {
      setError("Reset session is missing or expired. Please request a new OTP.");
      return;
    }

    if (formData.new_password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/reset-password/", {
        email,
        reset_token: resetToken,
        new_password: formData.new_password,
        confirm_password: formData.confirm_password,
      });

      sessionStorage.removeItem("resetEmail");
      sessionStorage.removeItem("resetToken");

      navigate("/login", {
        state: { successMessage: "Password reset successfully! Please log in with your new password." },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reset password. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container auth-container">
        <div className="card">
          <h1 className="card-title">Reset Password</h1>
          <p className="card-subtitle">Enter and confirm your new password to finish recovery.</p>

          <AlertMessage type="error" message={error} onClose={() => setError("")} />

          {!resetToken ? (
            <div className="empty-state" style={{ padding: "1rem 0" }}>
              <p>Your reset session is missing or expired.</p>
              <Link to="/forgot-password" className="btn btn-primary btn-sm">
                Start Over
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="new_password">New Password</label>
                <input
                  id="new_password"
                  type="password"
                  className="form-control"
                  placeholder="Minimum 8 characters"
                  value={formData.new_password}
                  onChange={(e) => setFormData({ ...formData, new_password: e.target.value })}
                  minLength={8}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm_password">Confirm New Password</label>
                <input
                  id="confirm_password"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter new password"
                  value={formData.confirm_password}
                  onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                  minLength={8}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? "Updating Password..." : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
