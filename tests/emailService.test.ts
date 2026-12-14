import { describe, it, expect, vi, afterEach } from "vitest";
import { sendTaskSummary } from "../src/services/emailService";

vi.mock("../src/services/firebase", () => ({
    auth: {
        currentUser: {
            getIdToken: vi.fn().mockResolvedValue("token-test"),
        },
    },
}));

describe("Servicio de correo", () => {

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("debe enviar correctamente la solicitud de resumen", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                message: "Resumen enviado correctamente.",
            }),
        });

        vi.stubGlobal("fetch", fetchMock);

        await sendTaskSummary();

        expect(fetchMock).toHaveBeenCalledWith(
            "/api/send-summary",
            {
                method: "POST",
                headers: {
                    Authorization: "Bearer token-test",
                },
            }
        );
    });

    it("debe informar un error si falla el envío", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: false,
            json: async () => ({
                error: "No se pudo enviar el resumen.",
            }),
        }));

        await expect(sendTaskSummary()).rejects.toThrow(
            "No se pudo enviar el resumen."
        );
    });
    it("debe manejar respuestas del servidor que no sean JSON", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: false,
            json: vi.fn().mockRejectedValue(
                new SyntaxError("Respuesta no válida")
            ),
        }));

        await expect(sendTaskSummary()).rejects.toThrow(
            "No se pudo enviar el resumen."
        );
    });

});