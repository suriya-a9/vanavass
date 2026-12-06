import ProtectedRoute from "./protectedRoute";

export default function PrivateRoute({ children }) {
    return <ProtectedRoute>{children}</ProtectedRoute>;
}