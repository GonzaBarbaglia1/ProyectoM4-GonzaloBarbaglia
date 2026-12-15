import { useState } from "react";
import type { SubmitEvent } from "react";
import { FirebaseError } from "firebase/app";
import { loginUser, loginWithGoogle } from "../services/authService";
import { Link } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [googleLoading, setGoogleLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (loading || googleLoading) return;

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

    async function handleGoogleLogin() {
        if (loading || googleLoading) return;

        setError("");
        setSuccess(false);
        setGoogleLoading(true);

        try {
            await loginWithGoogle();
            setSuccess(true);
            setPassword("");
        } catch (error: unknown) {
            if (error instanceof FirebaseError) {
                switch (error.code) {
                    case "auth/popup-closed-by-user":
                        setError("Se canceló el inicio de sesión.");
                        break;

                    case "auth/popup-blocked":
                        setError("Permití las ventanas emergentes del navegador.");
                        break;

                    case "auth/network-request-failed":
                        setError("Verificá tu conexión a internet.");
                        break;

                    case "auth/account-exists-with-different-credential":
                        setError("Ya existe una cuenta con otro método de acceso.");
                        break;

                    default:
                        setError("No se pudo iniciar sesión con Google.");
                }
            } else {
                setError("Ocurrió un error inesperado.");
            }
        } finally {
            setGoogleLoading(false);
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
                <button type="submit" disabled={loading || googleLoading}>
                    {loading ? "Ingresando..." : "Iniciar sesión"}
                </button>

                <div className="login-divider">
                    <span>o</span>
                </div>

                <button
                    type="button"
                    className="btn-google"
                    onClick={handleGoogleLogin}
                    disabled={loading || googleLoading}
                >
                    {googleLoading ? "Conectando..." : "Continuar con Google"}
                </button>
            </form>
            <p>
                ¿No tenés cuenta? <Link to="/register">Registrate</Link>
            </p>
        </main>
    );
}

export default Login;