import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import ProtectedRoute from "./routes/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import "./App.css";

function App() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Verificando sesión...</p>;
    }

    return (
        <Routes>
            <Route
                path="/login"
                element={user ? <Navigate to="/" replace /> : <Login />}
            />

            <Route
                path="/register"
                element={user ? <Navigate to="/" replace /> : <Register />}
            />

            <Route element={<ProtectedRoute user={user} />}>
                <Route
                    path="/"
                    element={
                        user ? <Dashboard key={user.uid} userId={user.uid} /> : null
                    }
                />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;