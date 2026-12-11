import { useState, useEffect } from "react";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import { logoutUser } from "../services/authService";
import { useTasks } from "../hooks/useTasks";
import { createTask, updateTask, toggleTask, deleteTask, } from "../services/taskService";


interface DashboardProps {
  userId: string;
}

function Dashboard({ userId }: DashboardProps) {
  const { tasks, loading, error } = useTasks(userId);
  const [taskError, setTaskError] = useState<string>("");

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

  async function handleAddTask(title: string, description: string) {
    setTaskError("");

    try {
      await createTask(title, description, userId);
    } catch (error) {
      setTaskError("No se pudo crear la tarea.");
      throw error;
    }
  }

  async function handleToggleTask(id: string) {
    setTaskError("");

    const task = tasks.find((task) => task.id === id);

    if (!task) return;

    try {
      await toggleTask(id, task.completed);
    } catch {
      setTaskError("No se pudo actualizar la tarea.");
    }
  }

  async function handleDeleteTask(id: string) {
    setTaskError("");

    try {
      await deleteTask(id);
    } catch {
      setTaskError("No se pudo eliminar la tarea.");
    }
  }

  async function handleEditTask(
    id: string,
    title: string,
    description: string
  ) {
    setTaskError("");

    try {
      await updateTask(id, title, description);
    } catch (error) {
      setTaskError("No se pudo editar la tarea.");
      throw error;
    }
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
      <TodoForm onAddTask={handleAddTask} />

      {taskError && <p role="alert">{taskError}</p>}

      {loading ? (
        <p>Cargando tareas...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <TodoList
          tasks={tasks}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
        />
      )}
    </main>
  );
}

export default Dashboard;