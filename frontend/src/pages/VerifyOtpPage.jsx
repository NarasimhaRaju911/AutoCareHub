import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import AlertMessage from "../components/AlertMessage";

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialEmail = location.state?.email || sessionStorage.getItem("resetEmail") || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(location.state?.cooldown ?? 60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState(location.state?.message || "");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/verify-otp/", {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      sessionStorage.setItem("resetEmail", email.trim().toLowerCase());
      sessionStorage.setItem("resetToken", response.data.reset_token);
      navigate("/reset-password", {
        state: {
          email: email.trim().toLowerCase(),
          resetToken: response.data.reset_token,
        },
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "OTP verification failed."));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setInfo("");
    setResending(true);
    try {
      const response = await api.post("/resend-otp/", { email: email.trim().toLowerCase() });
      setInfo(response.data.message);
      setCooldown(response.data.resend_cooldown || 60);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to resend OTP right now."));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container auth-container">
        <div className="card">
          <h1 className="card-title">Verify Gmail OTP</h1>
          <p className="card-subtitle">
            Enter the 6-digit code sent to your Gmail. OTP expires in 5 minutes (max 5 attempts).
          </p>

          <AlertMessage type="info" message={info} onClose={() => setInfo("")} />
          <AlertMessage type="error" message={error} onClose={() => setError("")} />

          <form onSubmit={handleVerify}>
            <div className="form-group">
              <label htmlFor="email">Gmail Address</label>
              <input
                id="email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="otp">6-Digit OTP</label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="form-control otp-input"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>

          <div style={{ marginTop: "1rem", textAlign: "center" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleResend}
              disabled={cooldown > 0 || resending || !email}
            >
              {resending ? "Resending..." : cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>

          <p className="auth-footer">
            <Link to="/forgot-password">Use a different email</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
