import React from "react";

export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="loading-wrapper" role="status" aria-live="polite">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
}
