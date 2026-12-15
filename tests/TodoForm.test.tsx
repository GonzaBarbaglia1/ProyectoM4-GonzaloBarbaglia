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
    // Prueba 2: validación del título obligatorio
    it("no debe crear una tarea sin título", async () => {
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

    it("debe conservar los datos si falla la creación", async () => {
        const onAddTask = vi.fn().mockRejectedValue(
            new Error("Error de conexión")
        );

        const user = userEvent.setup();

        render(<TodoForm onAddTask={onAddTask} />);

        const title = screen.getByRole("textbox", {
            name: /título/i
        });

        const description = screen.getByRole("textbox", {
            name: /descripción/i
        });

        await user.type(title, "Estudiar React");
        await user.type(description, "Repasar componentes");

        await user.click(screen.getByRole("button", {
            name: /agregar tarea/i
        }));

        expect(onAddTask).toHaveBeenCalledTimes(1);
        expect(title).toHaveValue("Estudiar React");
        expect(description).toHaveValue("Repasar componentes");
    });

    // Prueba 5: creación sin descripción
    it("debe crear una tarea sin descripción", async () => {
        const onAddTask = vi.fn().mockResolvedValue(undefined);
        const user = userEvent.setup();

        render(<TodoForm onAddTask={onAddTask} />);

        await user.type(
            screen.getByRole("textbox", { name: /título/i }),
            "Estudiar React"
        );

        await user.click(screen.getByRole("button", {
            name: /agregar tarea/i
        }));

        expect(onAddTask).toHaveBeenCalledWith(
            "Estudiar React",
            ""
        );
    });
    // Prueba 6: descripción sin título
    it("no debe crear una tarea con descripción pero sin título", async () => {
        const onAddTask = vi.fn().mockResolvedValue(undefined);
        const user = userEvent.setup();

        render(<TodoForm onAddTask={onAddTask} />);

        await user.type(
            screen.getByRole("textbox", { name: /descripción/i }),
            "Repasar componentes"
        );

        await user.click(screen.getByRole("button", {
            name: /agregar tarea/i
        }));

        expect(onAddTask).not.toHaveBeenCalled();
    });
});