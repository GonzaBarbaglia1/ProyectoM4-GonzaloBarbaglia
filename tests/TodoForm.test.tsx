import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoForm from "../src/components/TodoForm";

describe("TodoForm", () => {

    // Prueba 1: visualización del formulario
    it("debe mostrar el formulario de creación de tareas", () => {
        const onAddTask = vi.fn().mockResolvedValue(undefined);

        render(<TodoForm onAddTask={onAddTask} />);

        expect(screen.getByRole("textbox", {
            name: /título/i
        })).toBeInTheDocument();

        expect(screen.getByRole("textbox", {
            name: /descripción/i
        })).toBeInTheDocument();
    });

    // Prueba 2: validación de campos vacíos
    it("no debe crear una tarea con campos vacíos", async () => {
        const onAddTask = vi.fn().mockResolvedValue(undefined);
        const user = userEvent.setup();

        render(<TodoForm onAddTask={onAddTask} />);

        await user.click(screen.getByRole("button", {
            name: /agregar tarea/i
        }));

        expect(onAddTask).not.toHaveBeenCalled();
    });

    // Prueba 3: creación de una tarea válida
    it("debe crear una tarea con datos válidos", async () => {
        const onAddTask = vi.fn().mockResolvedValue(undefined);
        const user = userEvent.setup();

        render(<TodoForm onAddTask={onAddTask} />);

        await user.type(
            screen.getByRole("textbox", { name: /título/i }),
            "Estudiar TypeScript"
        );

        await user.type(
            screen.getByRole("textbox", { name: /descripción/i }),
            "Repasar interfaces"
        );

        await user.click(screen.getByRole("button", {
            name: /agregar tarea/i
        }));

        expect(onAddTask).toHaveBeenCalledWith(
            "Estudiar TypeScript",
            "Repasar interfaces"
        );
    });

});