
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import handler from "../api/verify-email";
import { adminAuth } from "../server/firebaseAdmin";
import {
    checkEmailVerification,
    requestEmailVerification
} from "../server/emailService";
import { canRequestVerification } from "../server/rateLimit";

vi.mock("../server/firebaseAdmin", () => ({
    adminAuth: {
        verifyIdToken: vi.fn(),
    },
}));

vi.mock("../server/emailService", () => ({
    checkEmailVerification: vi.fn(),
    requestEmailVerification: vi.fn(),
}));

vi.mock("../server/rateLimit", () => ({
    canRequestVerification: vi.fn(),
}));

function createResponse() {
    return {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
        setHeader: vi.fn(),
    };
}

function createRequest() {
    return {
        method: "POST",
        headers: {
            authorization: "Bearer token-test",
        },
    } as VercelRequest;
}

describe("API de verificación de Amazon SES", () => {

    beforeEach(() => {
        vi.resetAllMocks();

        vi.mocked(adminAuth.verifyIdToken).mockResolvedValue({
            uid: "usuario-test",
            email: "test@example.com",
            email_verified: true,
        } as Awaited<ReturnType<typeof adminAuth.verifyIdToken>>);
    });

    it("debe rechazar solicitudes GET", async () => {
        const req = {
            method: "GET",
            headers: {},
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(res.status).toHaveBeenCalledWith(405);
        expect(res.setHeader).toHaveBeenCalledWith("Allow", "POST");
    });

    it("debe rechazar usuarios sin autenticación", async () => {
        const req = {
            method: "POST",
            headers: {},
        } as VercelRequest;

        const res = createResponse();

        await handler(req, res as unknown as VercelResponse);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(requestEmailVerification).not.toHaveBeenCalled();
    });

    it("debe rechazar tokens inválidos", async () => {
        vi.mocked(adminAuth.verifyIdToken).mockRejectedValueOnce(
            new Error("Token inválido")
        );

        const res = createResponse();

        await handler(
            createRequest(),
            res as unknown as VercelResponse
        );

        expect(res.status).toHaveBeenCalledWith(401);
        expect(requestEmailVerification).not.toHaveBeenCalled();
    });

    it("debe rechazar correos no verificados en Firebase", async () => {
        vi.mocked(adminAuth.verifyIdToken).mockResolvedValueOnce({
            uid: "usuario-test",
            email: "test@example.com",
            email_verified: false,
        } as Awaited<ReturnType<typeof adminAuth.verifyIdToken>>);

        const res = createResponse();

        await handler(
            createRequest(),
            res as unknown as VercelResponse
        );

        expect(res.status).toHaveBeenCalledWith(403);
        expect(checkEmailVerification).not.toHaveBeenCalled();
        expect(requestEmailVerification).not.toHaveBeenCalled();
    });

    it("debe reconocer un correo ya verificado en Amazon SES", async () => {
        vi.mocked(checkEmailVerification).mockResolvedValueOnce(true);

        const res = createResponse();

        await handler(
            createRequest(),
            res as unknown as VercelResponse
        );

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith({
            verified: true,
            message: "Envío de correos habilitado.",
        });

        expect(requestEmailVerification).not.toHaveBeenCalled();
        expect(canRequestVerification).not.toHaveBeenCalled();
    });

    it("debe solicitar automáticamente una nueva verificación", async () => {
        vi.mocked(checkEmailVerification).mockResolvedValueOnce(false);
        vi.mocked(canRequestVerification).mockResolvedValueOnce(true);
        vi.mocked(requestEmailVerification).mockResolvedValueOnce(undefined);

        const res = createResponse();

        await handler(
            createRequest(),
            res as unknown as VercelResponse
        );

        expect(requestEmailVerification).toHaveBeenCalledWith(
            "test@example.com"
        );

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith({
            verified: false,
            requested: true,
            message: "Correo de verificación enviado.",
        });
    });

    it("debe respetar los límites de solicitudes", async () => {
        vi.mocked(checkEmailVerification).mockResolvedValueOnce(false);
        vi.mocked(canRequestVerification).mockResolvedValueOnce(false);

        const res = createResponse();

        await handler(
            createRequest(),
            res as unknown as VercelResponse
        );

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith({
            verified: false,
            requested: false,
            message: "Verificación pendiente o límite de solicitudes alcanzado.",
        });

        expect(requestEmailVerification).not.toHaveBeenCalled();
    });

    it("debe gestionar errores de Amazon SES", async () => {
        vi.mocked(checkEmailVerification).mockResolvedValueOnce(false);
        vi.mocked(canRequestVerification).mockResolvedValueOnce(true);

        vi.mocked(requestEmailVerification).mockRejectedValueOnce(
            new Error("Error de Amazon SES")
        );

        const res = createResponse();

        await handler(
            createRequest(),
            res as unknown as VercelResponse
        );

        expect(res.status).toHaveBeenCalledWith(500);

        expect(res.json).toHaveBeenCalledWith({
            error: "No se pudo comprobar o solicitar la verificación.",
        });
    });
});
