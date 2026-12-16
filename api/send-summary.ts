import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminAuth, adminDb } from "../server/firebaseAdmin.js";
import {
    sendEmail,
    checkEmailVerification
} from "../server/emailService.js";
import { canSendEmail } from "../server/rateLimit.js";

export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");

        return res.status(405).json({
            error: "Método no permitido.",
        });
    }
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Usuario no autenticado.",
        });
    }

    const token = authorization.split(" ")[1];

    const decodedToken = await adminAuth.verifyIdToken(token).catch(() => null);

    if (!decodedToken) {
        return res.status(401).json({
            error: "Token inválido o vencido.",
        });
    }

    const userId = decodedToken.uid;
    const email = decodedToken.email;
    if (!email || !decodedToken.email_verified) {
        return res.status(403).json({
            error: "Debés verificar tu correo electrónico.",
        });
    }
    try {
        const sesVerified = await checkEmailVerification(email);

        if (!sesVerified) {
            return res.status(403).json({
                error: "Debés confirmar la verificación de Amazon SES antes de enviar el resumen.",
            });
        }

        const snapshot = await adminDb
            .collection("tasks")
            .where("userId", "==", userId)
            .get();

        const tasks = snapshot.docs.map((doc) => doc.data());

        if (tasks.length === 0) {
            return res.status(400).json({
                error: "No tenés tareas para enviar.",
            });
        }
        const total = tasks.length;

        const pending = tasks.filter(
            (task) => !task.completed
        ).length;

        const completed = tasks.filter(
            (task) => task.completed
        ).length;

        const taskDetails = tasks.map((task, index) => {
            return `${index + 1}. ${task.title}
Descripción: ${task.description}
Estado: ${task.completed ? "Completada" : "Pendiente"}`;
        }).join("\n\n");

        const subject = "Resumen de tus tareas";

        const body = `Hola,

Este es el resumen de tus tareas:

Total de tareas: ${total}
Pendientes: ${pending}
Completadas: ${completed}

DETALLE DE TAREAS

${taskDetails}

Gestor estratégico de tareas.`;

        const allowed = await canSendEmail(userId);

        if (!allowed) {
            return res.status(429).json({
                error: "Se alcanzó el límite de envíos. Esperá 60 segundos antes de volver a intentar. Si alcanzaste el límite diario global, intentá mañana.",
            });
        }

        await sendEmail(email, subject, body);

        return res.status(200).json({
            message: "Resumen enviado correctamente.",
        });

    } catch (error) {
        console.error("Error al enviar el resumen:", error);

        return res.status(500).json({
            error: "No se pudo enviar el resumen de tareas.",
        });
    }
}