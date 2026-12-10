import { useState, useEffect } from "react";
import type { Task } from "../types/task";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import { logoutUser } from "../services/authService";

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => !task.completed).length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const [logoutError, setLogoutError] = useState<string>("");
  const [loggingOut, setLoggingOut] = useState<boolean>(false);

  async function handleLogout() {
    setLogoutError("");
    setLoggingOut(true);

    try {
      await logoutUser();
    } catch {
      setLogoutError("No se pudo cerrar la sesión.");
    } finally {
      setLoggingOut(false);
    }
  }

  useEffect(() => {
    document.title = `${pendingTasks} pendientes | Gestor de tareas`;
  }, [pendingTasks]);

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
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
      >
        {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
      </button>

      {logoutError && <p role="alert">{logoutError}</p>}

      <section className="task-summary">
        <div>
          <h2>Total de tareas</h2>
          <p>{totalTasks}</p>
        </div>

        <div>
          <h2>Pendientes</h2>
          <p>{pendingTasks}</p>
        </div>

        <div>
          <h2>Completadas</h2>
          <p>{completedTasks}</p>
        </div>
      </section>

      <TodoForm onAddTask={addTask} />
      <TodoList tasks={tasks}
        onToggleTask={toggleTask}
        onDeleteTask={deleteTask}
        onEditTask={editTask}
      />
    </main>
  );
}

export default Dashboard;