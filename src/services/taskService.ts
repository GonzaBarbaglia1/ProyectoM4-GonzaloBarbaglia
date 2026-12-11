import {
    collection,
    addDoc,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    onSnapshot,
} from "firebase/firestore";

import { db } from "./firebase";
import type { Task } from "../types/task";

const tasksCollection = collection(db, "tasks");

export async function createTask(
    title: string,
    description: string,
    userId: string
) {
    await addDoc(tasksCollection, {
        title,
        description,
        completed: false,
        userId,
    });
}

export async function updateTask(
    id: string,
    title: string,
    description: string
) {
    const taskRef = doc(db, "tasks", id);

    await updateDoc(taskRef, {
        title,
        description,
    });
}

export async function toggleTask(
    id: string,
    completed: boolean
) {
    const taskRef = doc(db, "tasks", id);

    await updateDoc(taskRef, {
        completed: !completed,
    });
}

export async function deleteTask(id: string) {
    const taskRef = doc(db, "tasks", id);

    await deleteDoc(taskRef);
}

export function subscribeToTasks(
    userId: string,
    onTasks: (tasks: Task[]) => void,
    onError: (error: Error) => void
) {
    const tasksQuery = query(
        tasksCollection,
        where("userId", "==", userId)
    );

    return onSnapshot(
        tasksQuery,
        (snapshot) => {
            const tasks: Task[] = snapshot.docs.map((document) => ({
                ...(document.data() as Omit<Task, "id">),
                id: document.id,
            }));

            onTasks(tasks);
        },
        onError
    );
}