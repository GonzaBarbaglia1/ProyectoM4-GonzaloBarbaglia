import { useState } from "react";
import type { SubmitEvent } from "react";
import { FirebaseError } from "firebase/app";
import { loginUser } from "../services/authService";
import { Link } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            await loginUser(email.trim(), password);
            setSuccess(true);
            setPassword("");
        } catch (error: unknown) {
            if (error instanceof FirebaseError) {
                switch (error.code) {
                    case "auth/invalid-credential":
                    case "auth/user-not-found":
                    case "auth/wrong-password":
                        setError("Correo o contraseña incorrectos.");
                        break;

                    case "auth/invalid-email":
                        setError("El correo electrónico no es válido.");
                        break;

                    case "auth/too-many-requests":
                        setError("Demasiados intentos. Probá más tarde.");
                        break;

                    case "auth/network-request-failed":
                        setError("Verificá tu conexión a internet.");
                        break;

                    default:
                        setError("No se pudo iniciar sesión.");
                }
            } else {
                setError("Ocurrió un error inesperado.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <main>
            <h1>Iniciar sesión</h1>

            <form onSubmit={handleSubmit}>
                <label htmlFor="email">Correo electrónico</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                />

                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                />

                {error && <p role="alert">{error}</p>}

                {success && (
                    <p role="status">Sesión iniciada correctamente.</p>
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Ingresando..." : "Iniciar sesión"}
                </button>
            </form>
            <p>
                ¿No tenés cuenta? <Link to="/register">Registrate</Link>
            </p>
        </main>
    );
}

export default Login;