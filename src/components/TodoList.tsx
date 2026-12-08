import type { Task } from "../types/task";
import TodoItem from "./TodoItem";

interface TodoListProps {
    tasks: Task[];
}

interface TodoListProps {
    tasks: Task[];
    onToggleTask: (id: string) => void;
}

function TodoList({ tasks, onToggleTask }: TodoListProps) {
    return (
        <section>
            {tasks.map((task) => (
                <TodoItem
                    key={task.id}
                    task={task}
                    onToggleTask={onToggleTask}
                />
            ))}
        </section>
    );
}

export default TodoList;