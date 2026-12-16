
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
    canSendEmail,
    canRequestVerification
} from "../server/rateLimit";

const { get, set } = vi.hoisted(() => ({
    get: vi.fn(),
    set: vi.fn(),
}));

vi.mock("../server/firebaseAdmin", () => ({
    adminDb: {
        collection: vi.fn().mockReturnValue({
            doc: vi.fn(),
        }),
        runTransaction: vi.fn(async (callback) => {
            return callback({ get, set });
        }),
    },
}));

describe("Control de frecuencia de correos", () => {

    beforeEach(() => {
        vi.clearAllMocks();
        get.mockReset();
    });

    it("debe permitir un envío dentro de los límites", async () => {
        get.mockResolvedValueOnce({
            data: () => ({ lastSent: 0 }),
        });

        get.mockResolvedValueOnce({
            data: () => ({ count: 10 }),
        });

        expect(await canSendEmail("usuario-test")).toBe(true);
        expect(set).toHaveBeenCalledTimes(2);
    });

    it("debe rechazar un segundo envío antes de 60 segundos", async () => {
        get.mockResolvedValueOnce({
            data: () => ({ lastSent: Date.now() }),
        });

        get.mockResolvedValueOnce({
            data: () => ({ count: 10 }),
        });

        expect(await canSendEmail("usuario-test")).toBe(false);
        expect(set).not.toHaveBeenCalled();
    });

    it("debe rechazar envíos al alcanzar el límite diario", async () => {
        get.mockResolvedValueOnce({
            data: () => ({ lastSent: 0 }),
        });

        get.mockResolvedValueOnce({
            data: () => ({ count: 50 }),
        });

        expect(await canSendEmail("usuario-test")).toBe(false);
        expect(set).not.toHaveBeenCalled();
    });

    it("debe permitir la primera solicitud de verificación", async () => {
        get.mockResolvedValueOnce({
            data: () => undefined,
        });

        get.mockResolvedValueOnce({
            data: () => ({ count: 0 }),
        });

        expect(
            await canRequestVerification("test@example.com")
        ).toBe(true);

        expect(set).toHaveBeenCalledTimes(2);
    });

    it("debe rechazar una nueva verificación antes de 15 minutos", async () => {
        get.mockResolvedValueOnce({
            data: () => ({
                lastRequested: Date.now() - 14 * 60 * 1000,
            }),
        });

        get.mockResolvedValueOnce({
            data: () => ({ count: 10 }),
        });

        expect(
            await canRequestVerification("test@example.com")
        ).toBe(false);

        expect(set).not.toHaveBeenCalled();
    });

    it("debe rechazar verificaciones al alcanzar el límite diario", async () => {
        get.mockResolvedValueOnce({
            data: () => ({ lastRequested: 0 }),
        });

        get.mockResolvedValueOnce({
            data: () => ({ count: 30 }),
        });

        expect(
            await canRequestVerification("test@example.com")
        ).toBe(false);

        expect(set).not.toHaveBeenCalled();
    });

});
