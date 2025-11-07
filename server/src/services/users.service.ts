import { db } from '../firebase.js';
import type {UserInterface} from "../interfaces/user.interface.js";

export async function getUser(uid: string) {
    const doc = await db.collection('users').doc(uid).get();
    return doc.exists ? { id: doc.id, ...doc.data() } as UserInterface : null;
}

export async function upsertUser(user: { uid: string; email?: string|null; name?: string|null; picture?: string|null }) {
    const ref = db.collection('users').doc(user.uid);
    await ref.set({
        email: user.email ?? null,
        name: user.name ?? null,
        picture: user.picture ?? null,
        updatedAt: new Date(),
    }, { merge: true });
}