
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { adminAuth } from "../server/firebaseAdmin.js";
import {
    requestEmailVerification,
    checkEmailVerification,
} from "../server/emailService.js";
import { canRequestVerification } from "../server/rateLimit.js";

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

    const decodedToken = await adminAuth
        .verifyIdToken(token)
        .catch(() => null);

    if (!decodedToken) {
        return res.status(401).json({
            error: "Token inválido o vencido.",
        });
    }

    const email = decodedToken.email;

    if (!email || !decodedToken.email_verified) {
        return res.status(403).json({
            error: "Debés verificar tu correo en Firebase.",
        });
    }

    try {
        const verified = await checkEmailVerification(email);

        if (verified) {
            return res.status(200).json({
                verified: true,
                message: "Envío de correos habilitado.",
            });
        }

        const allowed = await canRequestVerification(email);

        if (!allowed) {
            return res.status(200).json({
                verified: false,
                requested: false,
                message: "Verificación pendiente o límite de solicitudes alcanzado.",
            });
        }

        await requestEmailVerification(email);

        return res.status(200).json({
            verified: false,
            requested: true,
            message: "Correo de verificación enviado.",
        });

    } catch (error) {
        console.error("Error de verificación SES:", error);

        return res.status(500).json({
            error: "No se pudo comprobar o solicitar la verificación.",
        });
    }
}
