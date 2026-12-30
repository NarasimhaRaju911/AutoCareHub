import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/bookings/");
      setBookings(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load your bookings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this pending booking?")) return;
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      await api.patch(`/bookings/${id}/`, { status: "Cancelled" });
      setSuccess("Booking cancelled successfully.");
      fetchBookings();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not cancel booking."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="toolbar">
          <div className="page-header" style={{ marginBottom: 0 }}>
            <h1>My Bookings</h1>
            <p>Track all your vehicle service requests and their current status.</p>
          </div>
          <Link to="/book-service" className="btn btn-primary">
            + Book New Service
          </Link>
        </div>

        <AlertMessage type="success" message={success} onClose={() => setSuccess("")} />
        <AlertMessage type="error" message={error} onClose={() => setError("")} />

        <div className="table-card">
          {loading ? (
            <LoadingSpinner text="Loading your bookings..." />
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <h3>No bookings yet</h3>
              <p>You haven&apos;t booked any vehicle services yet. Schedule your first service now!</p>
              <Link to="/book-service" className="btn btn-primary">
                Book Vehicle Service
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Vehicle</th>
                    <th>Service Type</th>
                    <th>Preferred Date</th>
                    <th>Description</th>
                    <th>Bill</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>#{booking.id}</td>
                      <td>
                        <strong>{booking.vehicle_type}</strong>
                        <span className="sub-text">{booking.vehicle_registration_number}</span>
                      </td>
                      <td>{booking.service_type}</td>
                      <td>{booking.preferred_service_date}</td>
                      <td>{booking.additional_description || "—"}</td>
                      <td>
                        {booking.bill ? (
                          <div>
                            <strong>₹{Number(booking.bill.total_amount).toFixed(2)}</strong>
                            <span className="sub-text">{booking.bill.payment_status}</span>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        <div className="actions-cell">
                          <Link to={`/receipt/${booking.id}`} className="btn btn-outline btn-sm">
                            Receipt
                          </Link>
                          {booking.status === "Pending" && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={busyId === booking.id}
                              onClick={() => handleCancel(booking.id)}
                            >
                              {busyId === booking.id ? "Cancelling..." : "Cancel"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
