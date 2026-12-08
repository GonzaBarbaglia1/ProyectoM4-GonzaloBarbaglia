import { useState } from "react";
import type { Task } from "../types/task";


interface TodoItemProps {
    task: Task;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    onEditTask: (id: string, title: string, description: string) => void;
}

function TodoItem({ task, onToggleTask, onDeleteTask, onEditTask }: TodoItemProps) {

    const [isEditing, setIsEditing] = useState<boolean>(false);

    const [editedTitle, setEditedTitle] = useState<string>(task.title);

    const [editedDescription, setEditedDescription] = useState<string>(task.description);

    function startEditing() {
        setEditedTitle(task.title);
        setEditedDescription(task.description);
        setIsEditing(true);
    }
    function saveEditing() {
        if (!editedTitle.trim() || !editedDescription.trim()) {
            return;
        }

        onEditTask(task.id, editedTitle.trim(), editedDescription.trim());

        setIsEditing(false);
    }
    function cancelEditing() {
        setEditedTitle(task.title);
        setEditedDescription(task.description);
        setIsEditing(false);
    }
    return (
        <article>
            <label>
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                />
                Marcar como completada
            </label>
            {isEditing ? (
                <div>
                    <label htmlFor={`title-${task.id}`}>Título</label>
                    <input
                        id={`title-${task.id}`}
                        type="text"
                        value={editedTitle}
                        onChange={(event) => setEditedTitle(event.target.value)}
                    />

                    <label htmlFor={`description-${task.id}`}>Descripción</label>
                    <textarea
                        id={`description-${task.id}`}
                        value={editedDescription}
                        onChange={(event) => setEditedDescription(event.target.value)}
                    />
                </div>
            ) : (
                <>
                    <h2>{task.title}</h2>
                    <p>{task.description}</p>
                </>
            )}
            <span>
                {task.completed ? "Completada" : "Pendiente"}
            </span>
            {isEditing ? (
                <>
                    <button type="button" onClick={saveEditing}>
                        Guardar cambios
                    </button>

                    <button type="button" onClick={cancelEditing}>
                        Cancelar
                    </button>
                </>
            ) : (
                <button type="button" onClick={startEditing}>
                    Editar
                </button>
            )}
            <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
            >
                Eliminar
            </button>
        </article>
    );
}

export default TodoItem;