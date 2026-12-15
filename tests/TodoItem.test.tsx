import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "../src/components/TodoItem";
import type { Task } from "../src/types/task";

const task: Task = {
    id: "1",
    title: "Estudiar React",
    description: "Repasar componentes",
    completed: false,
    userId: "usuario-test",
};

describe("TodoItem", () => {
    it("debe permitir completar una tarea", async () => {
        const user = userEvent.setup();
        const onToggleTask = vi.fn();

        render(
            <TodoItem
                task={task}
                onToggleTask={onToggleTask}
                onDeleteTask={vi.fn()}
                onEditTask={vi.fn().mockResolvedValue(undefined)}
            />
        );

        await user.click(screen.getByRole("checkbox"));

        expect(onToggleTask).toHaveBeenCalledWith(task.id);
    });
    it("debe permitir eliminar una tarea", async () => {
        const user = userEvent.setup();
        const onDeleteTask = vi.fn();

        render(
            <TodoItem
                task={task}
                onToggleTask={vi.fn()}
                onDeleteTask={onDeleteTask}
                onEditTask={vi.fn().mockResolvedValue(undefined)}
            />
        );

        await user.click(screen.getByRole("button", {
            name: /eliminar/i
        }));

        expect(onDeleteTask).toHaveBeenCalledWith(task.id);
    });
    it("debe permitir editar una tarea", async () => {
        const user = userEvent.setup();
        const onEditTask = vi.fn().mockResolvedValue(undefined);

        render(
            <TodoItem
                task={task}
                onToggleTask={vi.fn()}
                onDeleteTask={vi.fn()}
                onEditTask={onEditTask}
            />
        );

        await user.click(screen.getByRole("button", {
            name: /editar/i
        }));

        const title = screen.getByDisplayValue(task.title);

        await user.clear(title);
        await user.type(title, "Estudiar Firebase");

        await user.click(screen.getByRole("button", {
            name: /guardar/i
        }));

        expect(onEditTask).toHaveBeenCalledWith(
            task.id,
            "Estudiar Firebase",
            task.description
        );
    });
    it("debe permitir editar una tarea y eliminar su descripción", async () => {
        const user = userEvent.setup();
        const onEditTask = vi.fn().mockResolvedValue(undefined);

        render(
            <TodoItem
                task={task}
                onToggleTask={vi.fn()}
                onDeleteTask={vi.fn()}
                onEditTask={onEditTask}
            />
        );

        await user.click(screen.getByRole("button", {
            name: /editar/i
        }));

        const description = screen.getByRole("textbox", {
            name: /descripción/i
        });

        await user.clear(description);

        await user.click(screen.getByRole("button", {
            name: /guardar/i
        }));

        expect(onEditTask).toHaveBeenCalledWith(
            task.id,
            task.title,
            ""
        );
    });
    it("no debe permitir guardar una tarea sin título", async () => {
        const user = userEvent.setup();
        const onEditTask = vi.fn().mockResolvedValue(undefined);

        render(
            <TodoItem
                task={task}
                onToggleTask={vi.fn()}
                onDeleteTask={vi.fn()}
                onEditTask={onEditTask}
            />
        );

        await user.click(screen.getByRole("button", {
            name: /editar/i
        }));

        const title = screen.getByRole("textbox", {
            name: /título/i
        });

        await user.clear(title);

        await user.click(screen.getByRole("button", {
            name: /guardar/i
        }));

        expect(onEditTask).not.toHaveBeenCalled();
    });
});