import ProtectedRoute from "../../utils/protectedRoute";

export default function AdminGuard({ children }) {
  return <ProtectedRoute admin>{children}</ProtectedRoute>;
}