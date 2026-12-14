import { auth } from "./firebase";

export async function sendTaskSummary(): Promise<void> {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("No hay un usuario autenticado.");
    }

    const token = await user.getIdToken();

    const response = await fetch("/api/send-summary", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
        throw new Error(
            data?.error || "No se pudo enviar el resumen."
        );
    }
}