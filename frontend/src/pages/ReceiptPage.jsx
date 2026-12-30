import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../services/api";
import { isAdminUser } from "../services/auth";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import AlertMessage from "../components/AlertMessage";

export default function ReceiptPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isAdmin = isAdminUser();

  useEffect(() => {
    api
      .get(`/bookings/${id}/receipt/`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getApiErrorMessage(err, "Unable to load bill receipt.")))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="container">
          <LoadingSpinner text="Loading bill receipt..." />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ maxWidth: "760px" }}>
          <AlertMessage type="error" message={error || "Receipt not found."} />
          <Link to={isAdmin ? "/admin-dashboard" : "/my-bookings"} className="btn btn-outline">
            Back to Bookings
          </Link>
        </div>
      </div>
    );
  }

  const { booking, bill } = data;
  const serviceCharge = Number(bill.service_charge || 0);
  const partsCharge = Number(bill.parts_charge || 0);
  const taxAmount = Number(bill.tax_amount || 0);
  const totalAmount = Number(bill.total_amount || 0);

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: "820px" }}>
        <div className="toolbar no-print">
          <Link to={isAdmin ? "/admin-dashboard" : "/my-bookings"} className="btn btn-outline">
            ← Back to {isAdmin ? "Admin Dashboard" : "My Bookings"}
          </Link>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            🖨️ Print / Save PDF Receipt
          </button>
        </div>

        <div className="card receipt-card">
          <div className="receipt-header">
            <div>
              <div className="brand" style={{ marginBottom: "0.35rem" }}>
                <span className="brand-icon" aria-hidden="true">🔧</span>
                <span className="brand-text">
                  AutoCare <span>Hub</span>
                </span>
              </div>
              <p className="sub-text">Vehicle Service &amp; Maintenance Center</p>
              <p className="sub-text">support@autocarehub.local</p>
            </div>

            <div className="receipt-meta">
              <h2>SERVICE RECEIPT</h2>
              <p>
                <strong>Receipt No:</strong> {bill.receipt_number}
              </p>
              <p>
                <strong>Booking ID:</strong> #{booking.id}
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(bill.generated_at).toLocaleDateString()}
              </p>
              <div style={{ marginTop: "0.4rem" }}>
                <span
                  className={`badge ${
                    bill.payment_status === "Paid" ? "badge-completed" : "badge-pending"
                  }`}
                >
                  Payment: {bill.payment_status}
                </span>
              </div>
            </div>
          </div>

          <hr className="receipt-divider" />

          <div className="receipt-details-grid">
            <div>
              <h4>Customer Details</h4>
              <p>
                <strong>{booking.customer_name}</strong>
              </p>
              <p>{booking.email}</p>
              <p>{booking.phone_number}</p>
            </div>

            <div>
              <h4>Vehicle &amp; Service Details</h4>
              <p>
                <strong>Vehicle:</strong> {booking.vehicle_type} ({booking.vehicle_registration_number})
              </p>
              <p>
                <strong>Service:</strong> {booking.service_type}
              </p>
              <p>
                <strong>Service Date:</strong> {booking.preferred_service_date}
              </p>
              <p>
                <strong>Booking Status:</strong> <StatusBadge status={booking.status} />
              </p>
            </div>
          </div>

          <div className="table-responsive" style={{ marginTop: "1.5rem" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th style={{ textAlign: "right" }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>{booking.service_type}</strong> — {booking.vehicle_type} Base Service Charge
                  </td>
                  <td style={{ textAlign: "right" }}>₹{serviceCharge.toFixed(2)}</td>
                </tr>
                <tr>
                  <td>Spare Parts &amp; Additional Labor</td>
                  <td style={{ textAlign: "right" }}>₹{partsCharge.toFixed(2)}</td>
                </tr>
                <tr>
                  <td>GST / Tax</td>
                  <td style={{ textAlign: "right" }}>₹{taxAmount.toFixed(2)}</td>
                </tr>
                <tr className="receipt-total-row">
                  <td>Total Payable Amount</td>
                  <td style={{ textAlign: "right" }}>₹{totalAmount.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {bill.notes && (
            <div className="receipt-notes">
              <strong>Mechanic / Billing Notes:</strong>
              <p>{bill.notes}</p>
            </div>
          )}

          <p className="receipt-footer-note">
            Thank you for choosing AutoCare Hub! This is a computer-generated service receipt.
          </p>
        </div>
      </div>
    </div>
  );
}
