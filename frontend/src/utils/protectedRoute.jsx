import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

export default function ProtectedRoute({ children, admin = false }) {
  const { token, loading } = useAuth();
  if (loading) return <div className="p-10">Loading…</div>;
  if (!token || (admin && localStorage.getItem("vanavass_admin_session") !== "true"))
    return <Navigate to="/admin" replace />;
  return children;
}