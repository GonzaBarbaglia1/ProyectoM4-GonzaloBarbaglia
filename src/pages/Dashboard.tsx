
import { useState, useEffect } from "react";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import { auth } from "../services/firebase";
import {
  logoutUser,
  refreshEmailVerification
} from "../services/authService";
import { useTasks } from "../hooks/useTasks";
import {
  createTask,
  updateTask,
  toggleTask,
  deleteTask
} from "../services/taskService";
import {
  sendTaskSummary,
  verifySesEmail
} from "../services/emailService";

type TaskFilter = "all" | "completed" | "pending";

interface DashboardProps {
  userId: string;
}

function Dashboard({ userId }: DashboardProps) {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const { tasks, loading, error } = useTasks(userId);
  const [taskError, setTaskError] = useState<string>("");
  const [sendingEmail, setSendingEmail] = useState<boolean>(false);
  const [emailMessage, setEmailMessage] = useState<string>("");
  const [emailError, setEmailError] = useState<string>("");
  const [logoutError, setLogoutError] = useState<string>("");
  const [loggingOut, setLoggingOut] = useState<boolean>(false);
  const [verificationError, setVerificationError] = useState<string>("");
  const [emailVerified, setEmailVerified] = useState<boolean>(
    auth.currentUser?.emailVerified ?? false
  );

  // Estados de verificación de Amazon SES
  const [sesVerified, setSesVerified] = useState(false);
  const [sesChecking, setSesChecking] = useState(false);
  const [sesMessage, setSesMessage] = useState("");
  const [sesError, setSesError] = useState("");

  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((task) => !task.completed).length;
  const completedTasks = tasks.filter((task) => task.completed).length;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") {
      return task.completed;
    }

    if (filter === "pending") {
      return !task.completed;
    }

    return true;
  });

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

  // Verificación automática de Firebase
  useEffect(() => {
    if (emailVerified) return;

    let active = true;
    let checking = false;

    async function checkEmailVerification() {
      if (!active || checking) return;

      checking = true;

      try {
        const verified = await refreshEmailVerification();

        if (active) {
          setEmailVerified(verified);
          setVerificationError("");
        }
      } catch {
        if (active) {
          setVerificationError(
            "No se pudo comprobar la verificación del correo."
          );
        }
      } finally {
        checking = false;
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void checkEmailVerification();
      }
    }

    void checkEmailVerification();

    window.addEventListener("focus", checkEmailVerification);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      active = false;

      window.removeEventListener(
        "focus",
        checkEmailVerification
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [emailVerified]);

  // Verificación automática de Amazon SES
  useEffect(() => {
    if (!emailVerified || sesVerified) return;

    let active = true;
    let checking = false;

    async function checkSesVerification() {
      if (!active || checking) return;

      checking = true;
      setSesChecking(true);
      setSesError("");

      try {
        const result = await verifySesEmail();

        if (active) {
          setSesVerified(result.verified);
          setSesMessage(result.message);
        }
      } catch (error) {
        if (active) {
          setSesError(
            error instanceof Error
              ? error.message
              : "No se pudo verificar el correo en Amazon SES."
          );
        }
      } finally {
        checking = false;

        if (active) {
          setSesChecking(false);
        }
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void checkSesVerification();
      }
    }

    void checkSesVerification();

    window.addEventListener("focus", checkSesVerification);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      active = false;

      window.removeEventListener(
        "focus",
        checkSesVerification
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [emailVerified, sesVerified]);

  async function handleSendSummary() {
    if (!emailVerified || !sesVerified || sendingEmail) return;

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

      {emailVerified ? (
        <p role="status" className="verification-success">
          Correo electrónico verificado.
        </p>
      ) : (
        <p className="verification-pending">
          Correo pendiente de verificación.
          Revisá tu bandeja de entrada.
        </p>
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

        {emailVerified && (
          <>
            {sesChecking ? (
              <p role="status">
                Comprobando autorización de envío...
              </p>
            ) : sesVerified ? (
              <p role="status" className="verification-success">
                Envío de correos habilitado.
              </p>
            ) : sesError ? (
              <p role="alert">{sesError}</p>
            ) : (
              <p className="verification-pending" role="status">
                {sesMessage || "Verificación de envío pendiente."}
                {" "}Revisá tu correo para confirmar el enlace
                de Amazon SES.
              </p>
            )}
          </>
        )}

        <button
          type="button"
          onClick={handleSendSummary}
          disabled={
            sendingEmail ||
            !emailVerified ||
            !sesVerified ||
            sesChecking ||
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

      <section className="task-filters" aria-label="Filtrar tareas">
        <button
          type="button"
          className={filter === "all" ? "active" : ""}
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          Todas
        </button>

        <button
          type="button"
          className={filter === "completed" ? "active" : ""}
          aria-pressed={filter === "completed"}
          onClick={() => setFilter("completed")}
        >
          Realizadas
        </button>

        <button
          type="button"
          className={filter === "pending" ? "active" : ""}
          aria-pressed={filter === "pending"}
          onClick={() => setFilter("pending")}
        >
          Pendientes
        </button>
      </section>

      {taskError && <p role="alert">{taskError}</p>}

      {loading ? (
        <p>Cargando tareas...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <TodoList
          tasks={filteredTasks}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
        />
      )}
    </main>
  );
}

export default Dashboard;
