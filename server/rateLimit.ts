
import { adminDb } from "./firebaseAdmin.js";

const EMAIL_INTERVAL = 60_000;
const DAILY_LIMIT = 50;
const VERIFICATION_INTERVAL = 15 * 60 * 1000;
const DAILY_VERIFICATION_LIMIT = 30;

export async function canSendEmail(
    userId: string
): Promise<boolean> {

    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);

    const reference = adminDb
        .collection("emailLimits")
        .doc(userId);

    const dailyReference = adminDb
        .collection("emailDailyLimits")
        .doc(today);

    return await adminDb.runTransaction(async (transaction) => {

        const snapshot = await transaction.get(reference);
        const dailySnapshot = await transaction.get(dailyReference);

        const lastSent = snapshot.data()?.lastSent ?? 0;
        const dailyCount = dailySnapshot.data()?.count ?? 0;

        if (now - lastSent < EMAIL_INTERVAL) {
            return false;
        }

        if (dailyCount >= DAILY_LIMIT) {
            return false;
        }

        transaction.set(reference, {
            lastSent: now,
        });

        transaction.set(dailyReference, {
            count: dailyCount + 1,
        });

        return true;
    });
}

export async function canRequestVerification(
    email: string
): Promise<boolean> {

    const now = Date.now();
    const today = new Date(now).toISOString().slice(0, 10);

    const reference = adminDb
        .collection("sesVerificationLimits")
        .doc(encodeURIComponent(email.toLowerCase()));

    const dailyReference = adminDb
        .collection("sesVerificationDailyLimits")
        .doc(today);

    return await adminDb.runTransaction(async (transaction) => {

        const snapshot = await transaction.get(reference);
        const dailySnapshot = await transaction.get(dailyReference);

        const lastRequested = snapshot.data()?.lastRequested ?? 0;
        const dailyCount = dailySnapshot.data()?.count ?? 0;

        if (now - lastRequested < VERIFICATION_INTERVAL) {
            return false;
        }

        if (dailyCount >= DAILY_VERIFICATION_LIMIT) {
            return false;
        }

        transaction.set(reference, {
            lastRequested: now,
        });

        transaction.set(dailyReference, {
            count: dailyCount + 1,
        });

        return true;
    });
}
