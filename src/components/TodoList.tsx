import type { Task } from "../types/task";
import TodoItem from "./TodoItem";

interface TodoListProps {
    tasks: Task[];
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
}

function TodoList({ tasks, onToggleTask, onDeleteTask }: TodoListProps) {
    return (
        <section>
            {tasks.map((task) => (
                <TodoItem
                    key={task.id}
                    task={task}
                    onToggleTask={onToggleTask}
                    onDeleteTask={onDeleteTask}
                />
            ))}
        </section>
    );
}

export default TodoList;