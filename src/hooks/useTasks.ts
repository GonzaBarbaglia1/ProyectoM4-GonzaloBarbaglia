import { useState, useEffect } from "react";
import type { Task } from "../types/task";
import { subscribeToTasks } from "../services/taskService";

export function useTasks(userId: string) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        const unsubscribe = subscribeToTasks(
            userId,
            (updatedTasks) => {
                setTasks(updatedTasks);
                setError("");
                setLoading(false);
            },
            () => {
                setError("No se pudieron cargar las tareas.");
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [userId]);

    return { tasks, loading, error };
}