import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import AlertMessage from "../components/AlertMessage";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/forgot-password/", { email: email.trim().toLowerCase() });
      sessionStorage.setItem("resetEmail", email.trim().toLowerCase());
      navigate("/verify-otp", {
        state: {
          email: email.trim().toLowerCase(),
          message: response.data.message,
          cooldown: response.data.resend_cooldown || 60,
        },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to process your request right now."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container auth-container">
        <div className="card">
          <h1 className="card-title">Forgot Password</h1>
          <p className="card-subtitle">
            Enter your registered Gmail address and we will send a 6-digit verification OTP.
          </p>

          <AlertMessage type="error" message={error} onClose={() => setError("")} />

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Registered Gmail Address</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Sending OTP..." : "Send 6-Digit OTP"}
            </button>
          </form>

          <p className="auth-footer">
            Remembered your password? <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
