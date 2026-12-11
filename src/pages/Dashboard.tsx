import { useState, useEffect } from "react";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import { auth } from "../services/firebase";
import {
  logoutUser,
  verifyUserEmail,
  refreshEmailVerification
} from "../services/authService";
import { useTasks } from "../hooks/useTasks";
import { createTask, updateTask, toggleTask, deleteTask, } from "../services/taskService";
import { sendTaskSummary } from "../services/emailService";


interface DashboardProps {
  userId: string;
}

function Dashboard({ userId }: DashboardProps) {
  const { tasks, loading, error } = useTasks(userId);
  const [taskError, setTaskError] = useState<string>("");
  const [sendingEmail, setSendingEmail] = useState<boolean>(false);
  const [emailMessage, setEmailMessage] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => !task.completed).length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const [logoutError, setLogoutError] = useState<string>("");
  const [loggingOut, setLoggingOut] = useState<boolean>(false);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [verificationMessage, setVerificationMessage] = useState<string>("");
  const [verificationError, setVerificationError] = useState<string>("");
  const [emailVerified, setEmailVerified] = useState<boolean>(
    auth.currentUser?.emailVerified ?? false
  );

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

  async function handleVerifyEmail() {
    setVerificationMessage("");
    setVerificationError("");
    setVerifying(true);

    try {
      await verifyUserEmail();

      setVerificationMessage(
        "Si tu correo aún no está verificado, revisá tu bandeja de entrada."
      );
    } catch {
      setVerificationError(
        "No se pudo solicitar la verificación del correo."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function handleRefreshVerification() {
    setVerificationMessage("");
    setVerificationError("");
    setVerifying(true);

    try {
      const verified = await refreshEmailVerification();

      setEmailVerified(verified);

      if (verified) {
        setVerificationMessage("Correo verificado correctamente.");
      } else {
        setVerificationError("Tu correo todavía no está verificado.");
      }
    } catch {
      setVerificationError("No se pudo comprobar la verificación.");
    } finally {
      setVerifying(false);
    }
  }

  async function handleSendSummary() {
    setEmailMessage("");
    setEmailError("");
    setSendingEmail(true);

    try {
      await sendTaskSummary();

      setEmailMessage(
        "Resumen enviado correctamente a tu correo."
      );
    } catch (error) {
      setEmailError(
        error instanceof Error
          ? error.message
          : "No se pudo enviar el resumen."
      );
    } finally {
      setSendingEmail(false);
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

      {!emailVerified ? (
        <div>
          <button
            type="button"
            onClick={handleVerifyEmail}
            disabled={verifying}
          >
            Verificar correo
          </button>

          <button
            type="button"
            onClick={handleRefreshVerification}
            disabled={verifying}
          >
            Ya verifiqué mi correo
          </button>
        </div>
      ) : (
        <p>Correo electrónico verificado.</p>
      )}

      {verificationMessage && (
        <p role="status">{verificationMessage}</p>
      )}

      {verificationError && (
        <p role="alert">{verificationError}</p>
      )}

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
      <section className="email-summary">
        <button
          type="button"
          onClick={handleSendSummary}
          disabled={
            sendingEmail ||
            !emailVerified ||
            loading ||
            !!error ||
            tasks.length === 0
          }
        >
          {sendingEmail
            ? "Enviando resumen..."
            : "Enviar resumen por correo"}
        </button>

        {emailMessage && (
          <p role="status">{emailMessage}</p>
        )}

        {emailError && (
          <p role="alert">{emailError}</p>
        )}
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