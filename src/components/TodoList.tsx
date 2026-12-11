import type { Task } from "../types/task";
import TodoItem from "./TodoItem";

interface TodoListProps {
    tasks: Task[];
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    onEditTask: (id: string, title: string, description: string) => Promise<void>;
}

function TodoList({
    tasks,
    onToggleTask,
    onDeleteTask,
    onEditTask
}: TodoListProps) {
    return (
        <section>
            {tasks.map((task) => (
                <TodoItem
                    key={task.id}
                    task={task}
                    onToggleTask={onToggleTask}
                    onDeleteTask={onDeleteTask}
                    onEditTask={onEditTask}
                />
            ))}
        </section>
    );
}

export default TodoList;