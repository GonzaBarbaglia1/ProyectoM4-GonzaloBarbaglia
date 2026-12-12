import { adminDb } from "./firebaseAdmin";

const EMAIL_INTERVAL = 60_000;

export async function canSendEmail(
    userId: string
): Promise<boolean> {
    const reference = adminDb
        .collection("emailLimits")
        .doc(userId);

    return await adminDb.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(reference);

        const lastSent = snapshot.data()?.lastSent ?? 0;
        const now = Date.now();

        if (now - lastSent < EMAIL_INTERVAL) {
            return false;
        }

        transaction.set(reference, {
            lastSent: now,
        });

        return true;
    });
}