import React from "react";
import { Navigate } from "react-router-dom";
import { isAuthenticated, isAdminUser } from "../services/auth";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdminUser()) {
    return <Navigate to="/" replace />;
  }

  return children;
}
