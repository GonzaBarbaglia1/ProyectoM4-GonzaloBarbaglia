import { useState } from "react";
import type { Task } from "./types/task";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import "./App.css";


function App() {
  const [tasks, setTasks] = useState<Task[]>([]);

  function addTask(title: string, description: string) {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: title,
      description: description,
      completed: false,
    };

    setTasks((prevTasks) => [...prevTasks, newTask]);
  }

  function toggleTask(id: string) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }
  function deleteTask(id: string) {
    setTasks((prevTasks) =>
      prevTasks.filter((task) => task.id !== id)
    );
  }
  function editTask(id: string, title: string, description: string) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id
          ? { ...task, title, description }
          : task
      )
    );
  }
  return (
    <main>
      <h1>Gestor estratégico de tareas</h1>

      <TodoForm onAddTask={addTask} />
      <TodoList tasks={tasks}
        onToggleTask={toggleTask}
        onDeleteTask={deleteTask}
        onEditTask={editTask}
      />
    </main>
  );
}

export default App;