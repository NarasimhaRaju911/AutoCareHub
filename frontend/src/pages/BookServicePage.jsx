import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import AlertMessage from "../components/AlertMessage";

const SERVICE_TYPES = [
  "General Service",
  "Oil Change",
  "Engine Repair",
  "Water Wash",
  "Brake Repair",
  "Battery Check",
];

function getTodayDateString() {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().split("T")[0];
}

export default function BookServicePage({ user }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customer_name: user?.full_name || "",
    email: user?.email || "",
    phone_number: user?.phone_number || "",
    vehicle_type: "Car",
    vehicle_registration_number: "",
    service_type: "General Service",
    preferred_service_date: getTodayDateString(),
    additional_description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    // Pre-fill latest profile details if available
    api
      .get("/profile/")
      .then((res) => {
        setFormData((prev) => ({
          ...prev,
          customer_name: prev.customer_name || res.data.full_name || "",
          email: prev.email || res.data.email || "",
          phone_number: prev.phone_number || res.data.phone_number || "",
        }));
      })
      .catch(() => {
        // Ignore silently — user can type details manually
      });
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/bookings/", formData);
      setSuccess("Your vehicle service booking has been submitted successfully!");
      setTimeout(() => navigate("/my-bookings"), 1200);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to create booking. Please check your details."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: "820px" }}>
        <div className="page-header">
          <h1>Book Vehicle Service</h1>
          <p>Fill out the form below to schedule a Bike or Car service appointment.</p>
        </div>

        <div className="card">
          <AlertMessage type="success" message={success} />
          <AlertMessage type="error" message={error} onClose={() => setError("")} />

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="customer_name">Customer Name</label>
                <input
                  id="customer_name"
                  name="customer_name"
                  type="text"
                  className="form-control"
                  value={formData.customer_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone_number">Phone Number</label>
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  className="form-control"
                  placeholder="e.g. 9876543210"
                  value={formData.phone_number}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="vehicle_type">Vehicle Type</label>
                <select
                  id="vehicle_type"
                  name="vehicle_type"
                  className="form-control"
                  value={formData.vehicle_type}
                  onChange={handleChange}
                  required
                >
                  <option value="Bike">Bike</option>
                  <option value="Car">Car</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="vehicle_registration_number">Vehicle Registration Number</label>
                <input
                  id="vehicle_registration_number"
                  name="vehicle_registration_number"
                  type="text"
                  className="form-control"
                  placeholder="e.g. KA01AB1234"
                  value={formData.vehicle_registration_number}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="service_type">Service Type</label>
                <select
                  id="service_type"
                  name="service_type"
                  className="form-control"
                  value={formData.service_type}
                  onChange={handleChange}
                  required
                >
                  {SERVICE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group full-width">
                <label htmlFor="preferred_service_date">Preferred Service Date</label>
                <input
                  id="preferred_service_date"
                  name="preferred_service_date"
                  type="date"
                  className="form-control"
                  min={getTodayDateString()}
                  value={formData.preferred_service_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label htmlFor="additional_description">Additional Description (Optional)</label>
                <textarea
                  id="additional_description"
                  name="additional_description"
                  className="form-control"
                  placeholder="Describe any specific issue, noise, or service request..."
                  value={formData.additional_description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? "Submitting Booking..." : "Confirm Booking Request"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
