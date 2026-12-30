import React, { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "../services/api";
import { getAuthToken, saveAuthSession } from "../services/auth";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

export default function ProfilePage({ onProfileUpdate }) {
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    address: "",
    city: "",
  });
  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    api
      .get("/profile/")
      .then((res) => {
        setProfile(res.data);
      })
      .catch((err) => {
        setProfileMsg({ type: "error", text: getApiErrorMessage(err, "Failed to load profile.") });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg({ type: "", text: "" });
    try {
      const response = await api.patch("/profile/", {
        full_name: profile.full_name,
        phone_number: profile.phone_number,
        address: profile.address,
        city: profile.city,
      });
      const updated = response.data.profile;
      setProfile(updated);
      saveAuthSession(getAuthToken(), updated);
      onProfileUpdate(updated);
      setProfileMsg({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({ type: "error", text: getApiErrorMessage(err, "Failed to update profile.") });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwords.new_password !== passwords.confirm_password) {
      setPasswordMsg({ type: "error", text: "New passwords do not match." });
      return;
    }

    setSavingPassword(true);
    try {
      const response = await api.post("/change-password/", passwords);
      if (response.data.token) {
        saveAuthSession(response.data.token, profile);
      }
      setPasswords({ current_password: "", new_password: "", confirm_password: "" });
      setPasswordMsg({ type: "success", text: "Password changed successfully." });
    } catch (err) {
      setPasswordMsg({ type: "error", text: getApiErrorMessage(err, "Failed to change password.") });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <LoadingSpinner text="Loading your profile..." />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>Customer Profile</h1>
          <p>Update your personal contact details or change your account password.</p>
        </div>

        <div className="profile-grid">
          <div className="card">
            <h2 className="card-title">Personal Details</h2>
            <p className="card-subtitle">Keep your phone number and address up to date.</p>

            <AlertMessage
              type={profileMsg.type || "info"}
              message={profileMsg.text}
              onClose={() => setProfileMsg({ type: "", text: "" })}
            />

            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  type="text"
                  className="form-control"
                  value={profile.full_name || ""}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={profile.email || ""}
                  disabled
                />
                <div className="form-hint">Email address cannot be changed.</div>
              </div>

              <div className="form-group">
                <label htmlFor="phone_number">Phone Number</label>
                <input
                  id="phone_number"
                  type="tel"
                  className="form-control"
                  value={profile.phone_number || ""}
                  onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  className="form-control"
                  value={profile.city || ""}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  className="form-control"
                  value={profile.address || ""}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save Profile Changes"}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="card-title">Change Password</h2>
            <p className="card-subtitle">Use a strong password with at least 8 characters.</p>

            <AlertMessage
              type={passwordMsg.type || "info"}
              message={passwordMsg.text}
              onClose={() => setPasswordMsg({ type: "", text: "" })}
            />

            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label htmlFor="current_password">Current Password</label>
                <input
                  id="current_password"
                  type="password"
                  className="form-control"
                  value={passwords.current_password}
                  onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new_password">New Password</label>
                <input
                  id="new_password"
                  type="password"
                  className="form-control"
                  minLength={8}
                  value={passwords.new_password}
                  onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm_password">Confirm New Password</label>
                <input
                  id="confirm_password"
                  type="password"
                  className="form-control"
                  minLength={8}
                  value={passwords.confirm_password}
                  onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
