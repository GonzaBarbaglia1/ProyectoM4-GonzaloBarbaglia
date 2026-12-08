import type { Task } from "../types/task";

interface TodoItemProps {
    task: Task;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
}

function TodoItem({ task, onToggleTask, onDeleteTask }: TodoItemProps) {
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
            <h2>{task.title}</h2>
            <p>{task.description}</p>
            <span>
                {task.completed ? "Completada" : "Pendiente"}
            </span>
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