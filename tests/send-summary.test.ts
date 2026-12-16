
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import handler from "../api/send-summary";
import { adminAuth, adminDb } from "../server/firebaseAdmin";
import {
    sendEmail,
    checkEmailVerification
} from "../server/emailService";
import { canSendEmail } from "../server/rateLimit";

vi.mock("../server/firebaseAdmin", () => ({
    adminAuth: {
        verifyIdToken: vi.fn().mockRejectedValue(
            new Error("Token inválido")
        ),
    },
    adminDb: {},
}));

vi.mock("../server/emailService", () => ({
    sendEmail: vi.fn(),
    checkEmailVerification: vi.fn(),
}));

vi.mock("../server/rateLimit", () => ({
    canSendEmail: vi.fn(),
}));

function createResponse() {
    const response = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
        setHeader: vi.fn(),
    };

    return response;
}

describe("API de envío de resumen", () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("debe rechazar solicitudes GET", async () => {
        const req = {
            method: "GET",
            headers: {},
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(res.status).toHaveBeenCalledWith(405);
    });

    it("debe rechazar usuarios sin autenticación", async () => {
        const req = {
            method: "POST",
            headers: {},
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(res.status).toHaveBeenCalledWith(401);
    });

    it("debe rechazar tokens inválidos", async () => {
        const req = {
            method: "POST",
            headers: {
                authorization: "Bearer token-invalido",
            },
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(res.status).toHaveBeenCalledWith(401);
    });

    it("debe rechazar correos no verificados en Amazon SES", async () => {
        vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({
            uid: "usuario-test",
            email: "test@example.com",
            email_verified: true,
        } as Awaited<ReturnType<typeof adminAuth.verifyIdToken>>);

        vi.mocked(checkEmailVerification).mockResolvedValueOnce(false);

        const req = {
            method: "POST",
            headers: {
                authorization: "Bearer token-test",
            },
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(checkEmailVerification).toHaveBeenCalledWith(
            "test@example.com"
        );

        expect(res.status).toHaveBeenCalledWith(403);

        expect(res.json).toHaveBeenCalledWith({
            error: "Debés confirmar la verificación de Amazon SES antes de enviar el resumen.",
        });

        expect(sendEmail).not.toHaveBeenCalled();
        expect(canSendEmail).not.toHaveBeenCalled();
    });

    it("debe responder con error 500 si falla Amazon SES", async () => {
        vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({
            uid: "usuario-test",
            email: "test@example.com",
            email_verified: true,
        } as Awaited<ReturnType<typeof adminAuth.verifyIdToken>>);

        vi.mocked(checkEmailVerification).mockResolvedValueOnce(true);

        Object.assign(adminDb, {
            collection: vi.fn().mockReturnValue({
                where: vi.fn().mockReturnValue({
                    get: vi.fn().mockResolvedValue({
                        docs: [
                            {
                                data: () => ({
                                    title: "Estudiar React",
                                    description: "Repasar componentes",
                                    completed: false,
                                }),
                            },
                        ],
                    }),
                }),
            }),
        });

        vi.mocked(canSendEmail).mockResolvedValueOnce(true);

        vi.mocked(sendEmail).mockRejectedValueOnce(
            new Error("Error de Amazon SES")
        );

        const req = {
            method: "POST",
            headers: {
                authorization: "Bearer token-test",
            },
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(sendEmail).toHaveBeenCalledTimes(1);

        expect(res.status).toHaveBeenCalledWith(500);

        expect(res.json).toHaveBeenCalledWith({
            error: "No se pudo enviar el resumen de tareas.",
        });
    });
});
