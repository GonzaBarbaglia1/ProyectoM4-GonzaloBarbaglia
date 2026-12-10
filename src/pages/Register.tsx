import { useState } from "react";
import type { FormEvent } from "react";
import { registerUser } from "../services/authService";
import { FirebaseError } from "firebase/app";
import { Link } from "react-router-dom";

function Register() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            await registerUser(email.trim(), password);
            setSuccess(true);
            setEmail("");
            setPassword("");
        } catch (error: unknown) {
            if (error instanceof FirebaseError) {
                switch (error.code) {
                    case "auth/email-already-in-use":
                        setError("Este correo ya está registrado.");
                        break;

                    case "auth/invalid-email":
                        setError("El correo electrónico no es válido.");
                        break;

                    case "auth/weak-password":
                        setError("La contraseña es demasiado débil.");
                        break;

                    case "auth/network-request-failed":
                        setError("Verificá tu conexión a internet.");
                        break;

                    default:
                        setError("No se pudo registrar el usuario.");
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
            <h1>Crear cuenta </h1>

            <form onSubmit={handleSubmit} >
                <label htmlFor="email" > Correo electrónico </label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)
                    }
                    required
                />

                <label htmlFor="password" > Contraseña </label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={6}
                    required
                />

                {error && <p role="alert" > {error} </p>}
                {success && <p role="status" > Usuario registrado correctamente.</p>}

                <button type="submit" disabled={loading} >
                    {loading ? "Registrando..." : "Crear cuenta"}
                </button>
            </form>
            <p>
                ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
            </p>
        </main>
    );
}

export default Register;