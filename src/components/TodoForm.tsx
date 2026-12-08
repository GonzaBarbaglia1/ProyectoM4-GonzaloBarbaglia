import { useState } from "react";
import type { FormEvent } from "react";

interface TodoFormProps {
    onAddTask: (title: string, description: string) => void;
}

function TodoForm({ onAddTask }: TodoFormProps) {
    const [title, setTitle] = useState<string>("");
    const [description, setDescription] = useState<string>("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!title.trim() || !description.trim()) {
            return;
        }

        onAddTask(title.trim(), description.trim());

        setTitle("");
        setDescription("");
    }

    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="title">Título</label>
            <input
                id="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
            />

            <label htmlFor="description">Descripción</label>
            <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
            />

            <button type="submit">Agregar tarea</button>
        </form>
    );
}

export default TodoForm;