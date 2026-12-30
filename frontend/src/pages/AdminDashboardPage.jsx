import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

const STATUS_OPTIONS = ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"];
const FILTER_TABS = ["All", ...STATUS_OPTIONS];

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingBillBooking, setEditingBillBooking] = useState(null);
  const [billForm, setBillForm] = useState({
    service_charge: "0",
    parts_charge: "0",
    tax_amount: "0",
    payment_status: "Unpaid",
    notes: "",
  });
  const [savingBill, setSavingBill] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/admin/bookings/");
      setBookings(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load admin bookings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      await api.patch(`/admin/bookings/${id}/status/`, { status: newStatus });
      setSuccess(`Booking #${id} status updated to ${newStatus}.`);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update booking status."));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete booking #${id} permanently?`)) return;
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      await api.delete(`/admin/bookings/${id}/`);
      setSuccess(`Booking #${id} deleted.`);
      setBookings((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete booking."));
    } finally {
      setBusyId(null);
    }
  };

  const openBillEditor = (booking) => {
    const bill = booking.bill || {};
    setEditingBillBooking(booking);
    setBillForm({
      service_charge: String(bill.service_charge ?? "0"),
      parts_charge: String(bill.parts_charge ?? "0"),
      tax_amount: String(bill.tax_amount ?? "0"),
      payment_status: bill.payment_status || "Unpaid",
      notes: bill.notes || "",
    });
  };

  const handleSaveBill = async (e) => {
    e.preventDefault();
    if (!editingBillBooking) return;
    setSavingBill(true);
    setError("");
    setSuccess("");
    try {
      const response = await api.patch(`/admin/bookings/${editingBillBooking.id}/bill/`, billForm);
      const updatedBill = response.data.bill;
      setBookings((prev) =>
        prev.map((b) => (b.id === editingBillBooking.id ? { ...b, bill: updatedBill } : b))
      );
      setSuccess(`Bill receipt updated for Booking #${editingBillBooking.id}.`);
      setEditingBillBooking(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update bill receipt."));
    } finally {
      setSavingBill(false);
    }
  };

  const filteredBookings =
    activeFilter === "All"
      ? bookings
      : bookings.filter((b) => b.status === activeFilter);

  const counts = STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = bookings.filter((b) => b.status === s).length;
    return acc;
  }, {});

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>Admin Dashboard</h1>
          <p>Manage all customer vehicle service bookings, confirm requests, and update statuses.</p>
        </div>

        <AlertMessage type="success" message={success} onClose={() => setSuccess("")} />
        <AlertMessage type="error" message={error} onClose={() => setError("")} />

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{bookings.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{counts.Pending || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Confirmed</div>
            <div className="stat-value">{counts.Confirmed || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">In Progress</div>
            <div className="stat-value">{counts["In Progress"] || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{counts.Completed || 0}</div>
          </div>
        </div>

        <div className="toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter bookings by status">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-tab ${activeFilter === tab ? "active" : ""}`}
                onClick={() => setActiveFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchBookings}>
            Refresh List
          </button>
        </div>

        <div className="table-card">
          {loading ? (
            <LoadingSpinner text="Loading all customer bookings..." />
          ) : filteredBookings.length === 0 ? (
            <div className="empty-state">
              <h3>No bookings found</h3>
              <p>There are no bookings matching the selected filter.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer Details</th>
                    <th>Vehicle Details</th>
                    <th>Service &amp; Date</th>
                    <th>Bill &amp; Receipt</th>
                    <th>Current Status</th>
                    <th>Update Status</th>
                    <th>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>#{booking.id}</td>
                      <td>
                        <strong>{booking.customer_name}</strong>
                        <span className="sub-text">{booking.email}</span>
                        <span className="sub-text">{booking.phone_number}</span>
                      </td>
                      <td>
                        <strong>{booking.vehicle_type}</strong>
                        <span className="sub-text">{booking.vehicle_registration_number}</span>
                      </td>
                      <td>
                        <strong>{booking.service_type}</strong>
                        <span className="sub-text">Date: {booking.preferred_service_date}</span>
                        {booking.additional_description && (
                          <span className="sub-text">{booking.additional_description}</span>
                        )}
                      </td>
                      <td>
                        {booking.bill ? (
                          <div>
                            <strong>₹{Number(booking.bill.total_amount).toFixed(2)}</strong>
                            <span className="sub-text">{booking.bill.payment_status}</span>
                          </div>
                        ) : (
                          "—"
                        )}
                        <div className="actions-cell" style={{ marginTop: "0.35rem" }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openBillEditor(booking)}
                          >
                            Edit Bill
                          </button>
                          <Link to={`/receipt/${booking.id}`} className="btn btn-outline btn-sm">
                            Receipt
                          </Link>
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        <select
                          aria-label={`Change status for booking ${booking.id}`}
                          className="form-control"
                          style={{ minWidth: "140px", padding: "0.4rem 0.6rem" }}
                          value={booking.status}
                          disabled={busyId === booking.id}
                          onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={busyId === booking.id}
                          onClick={() => handleDelete(booking.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {editingBillBooking && (
          <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Bill Receipt">
            <div className="modal-card card">
              <h2 className="card-title">Edit Bill — Booking #{editingBillBooking.id}</h2>
              <p className="card-subtitle">
                {editingBillBooking.customer_name} ({editingBillBooking.vehicle_type} -{" "}
                {editingBillBooking.vehicle_registration_number})
              </p>

              <form onSubmit={handleSaveBill}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="service_charge">Service Charge (₹)</label>
                    <input
                      id="service_charge"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      value={billForm.service_charge}
                      onChange={(e) => setBillForm({ ...billForm, service_charge: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="parts_charge">Parts &amp; Extra Charge (₹)</label>
                    <input
                      id="parts_charge"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      value={billForm.parts_charge}
                      onChange={(e) => setBillForm({ ...billForm, parts_charge: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="tax_amount">GST / Tax (₹)</label>
                    <input
                      id="tax_amount"
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      value={billForm.tax_amount}
                      onChange={(e) => setBillForm({ ...billForm, tax_amount: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="payment_status">Payment Status</label>
                    <select
                      id="payment_status"
                      className="form-control"
                      value={billForm.payment_status}
                      onChange={(e) => setBillForm({ ...billForm, payment_status: e.target.value })}
                    >
                      <option value="Unpaid">Unpaid</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label htmlFor="bill_notes">Billing / Mechanic Notes</label>
                    <textarea
                      id="bill_notes"
                      className="form-control"
                      placeholder="e.g. Replaced synthetic engine oil and oil filter"
                      value={billForm.notes}
                      onChange={(e) => setBillForm({ ...billForm, notes: e.target.value })}
                    />
                  </div>
                </div>

                <div className="actions-cell" style={{ justifyContent: "flex-end", marginTop: "0.75rem" }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setEditingBillBooking(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={savingBill}>
                    {savingBill ? "Saving..." : "Save Bill"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
