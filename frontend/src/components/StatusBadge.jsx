import React from "react";

const STATUS_CLASS_MAP = {
  Pending: "badge badge-pending",
  Confirmed: "badge badge-confirmed",
  "In Progress": "badge badge-progress",
  Completed: "badge badge-completed",
  Cancelled: "badge badge-cancelled",
};

export default function StatusBadge({ status }) {
  const className = STATUS_CLASS_MAP[status] || "badge";
  return <span className={className}>{status}</span>;
}
