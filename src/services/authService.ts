import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendEmailVerification,
    GoogleAuthProvider,
    signInWithPopup
} from "firebase/auth";

import { auth } from "./firebase";

export async function registerUser(
    email: string,
    password: string
) {
    const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    );

    await sendEmailVerification(userCredential.user);

    return userCredential;
}

export async function loginUser(
    email: string,
    password: string
) {
    return await signInWithEmailAndPassword(
        auth,
        email,
        password
    );
}

export async function loginWithGoogle() {
    const provider = new GoogleAuthProvider();

    return await signInWithPopup(auth, provider);
}

export async function logoutUser() {
    await signOut(auth);
}

export async function verifyUserEmail(): Promise<void> {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("No hay un usuario autenticado.");
    }

    if (!user.emailVerified) {
        await sendEmailVerification(user);
    }
}
export async function refreshEmailVerification(): Promise<boolean> {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("No hay un usuario autenticado.");
    }

    await user.reload();
    await user.getIdToken(true);

    return user.emailVerified;
}