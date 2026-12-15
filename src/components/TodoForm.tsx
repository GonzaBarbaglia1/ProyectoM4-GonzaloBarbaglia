import { useState } from "react";
import type { FormEvent } from "react";

interface TodoFormProps {
    onAddTask: (title: string, description: string) => Promise<void>;
}

function TodoForm({ onAddTask }: TodoFormProps) {
    const [title, setTitle] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [saving, setSaving] = useState<boolean>(false);
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!title.trim() || saving) {
            return;
        }

        setSaving(true);

        try {
            await onAddTask(title.trim(), description.trim());

            setTitle("");
            setDescription("");
        } catch {
            // Conservamos los campos si falla el guardado.
        } finally {
            setSaving(false);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <label htmlFor="title">Título</label>
            <input
                id="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={saving}
                required
            />

            <label htmlFor="description">Descripción (opcional)</label>
            <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Agregá una descripción si lo necesitás"
                disabled={saving}
            />
            <button type="submit" disabled={saving}>
                {saving ? "Guardando..." : "Agregar tarea"}
            </button>
        </form>
    );
}

export default TodoForm;