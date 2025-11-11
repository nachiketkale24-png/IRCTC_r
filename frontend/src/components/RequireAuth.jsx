import React from "react";
import { Navigate } from "react-router-dom";

export default function RequireAuth({ children, adminOnly = false }){
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token) return <Navigate to="/login" replace />;

  if (adminOnly && user?.role !== "admin") return <div className="text-center py-12">Access denied — admin only.</div>;

  return children;
}
