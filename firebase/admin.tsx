import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Normalise FIREBASE_PRIVATE_KEY however it was injected:
 *  - literal "\n" sequences (single-line env var / docker --env-file) -> real newlines
 *  - wrapping quotes kept verbatim by `docker run --env-file` (it does NOT strip
 *    quotes like dotenv does) -> removed
 */
function normalizePrivateKey(raw: string | undefined): string | undefined {
    if (!raw) return raw;
    let key = raw.trim();
    if (
        (key.startsWith('"') && key.endsWith('"')) ||
        (key.startsWith("'") && key.endsWith("'"))
    ) {
        key = key.slice(1, -1);
    }
    return key.replace(/\\n/g, "\n");
}

// Initialize Firebase Admin SDK.
// Called lazily (on first use), NOT at import time: `next build` imports
// server modules while collecting page data, and the server secrets are
// intentionally absent at build time (they're injected at `docker run`).
function initFirebaseAdmin() {
    if (!getApps().length) {
        initializeApp({
            credential: cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY),
            }),
        });
    }

    return {
        auth: getAuth(),
        db: getFirestore(),
    };
}

let admin: { auth: Auth; db: Firestore } | undefined;
const getAdmin = () => (admin ??= initFirebaseAdmin());

// Lazy proxies keep the existing `import { auth, db } from "@/firebase/admin"`
// API unchanged while deferring initialization to the first property access.
function lazy<T extends object>(pick: () => T): T {
    return new Proxy({} as T, {
        get(_target, prop) {
            const target = pick();
            const value = Reflect.get(target, prop, target);
            return typeof value === "function" ? value.bind(target) : value;
        },
    });
}

export const auth = lazy(() => getAdmin().auth);
export const db = lazy(() => getAdmin().db);
