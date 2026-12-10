import { Navigate, Outlet } from "react-router-dom";
import type { User } from "firebase/auth";

interface ProtectedRouteProps {
    user: User | null;
}

function ProtectedRoute({ user }: ProtectedRouteProps) {
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;