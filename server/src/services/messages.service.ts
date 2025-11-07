import { db } from '../firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export async function sendMessage(roomId: string, authorId: string, content: string) {
    const ref = db.collection('rooms').doc(roomId).collection('messages').doc();
    const doc = { authorId, content, createdAt: FieldValue.serverTimestamp() };
    await ref.set(doc);
    return { id: ref.id, ...doc };
}

export async function listMessages(roomId: string, limit = 50, cursor?: FirebaseFirestore.DocumentSnapshot) {
    let q = db.collection('rooms').doc(roomId).collection('messages')
        .orderBy('createdAt', 'desc').limit(limit);
    if (cursor) q = q.startAfter(cursor);
    const snap = await q.get();
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const nextCursor = snap.docs.length ? snap.docs.at(-1) : undefined;
    return { items, nextCursor };
}