import { db } from '../firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export type BaseMessage = {
    id?: string;
    authorId: string;
    type: 'text' | 'video';
    createdAt: FirebaseFirestore.FieldValue | FirebaseFirestore.Timestamp | null;
};

export type TextMessage = BaseMessage & {
    type: 'text';
    content: string;
};

export type VideoMessage = BaseMessage & {
    type: 'video';
    mediaUrl: string;
    thumbnailUrl?: string | null;
    durationSec?: number | null;
    size?: number | null;
    nsfw?: boolean | null;
    consent?: boolean | null;
};

export async function sendMessage(roomId: string, authorId: string, content: string) {
    const ref = db.collection('rooms').doc(roomId).collection('messages').doc();
    const doc: TextMessage = { authorId, type: 'text', content, createdAt: FieldValue.serverTimestamp() };
    await ref.set(doc);
    return { id: ref.id, ...doc };
}

export async function sendVideoMessage(roomId: string, authorId: string, payload: Omit<VideoMessage, 'id' | 'authorId' | 'type' | 'createdAt'> & { mediaUrl: string }) {
    const ref = db.collection('rooms').doc(roomId).collection('messages').doc();
    const doc: VideoMessage = {
        authorId,
        type: 'video',
        mediaUrl: payload.mediaUrl,
        thumbnailUrl: payload.thumbnailUrl ?? null,
        durationSec: payload.durationSec ?? null,
        size: payload.size ?? null,
        nsfw: payload.nsfw ?? null,
        consent: payload.consent ?? null,
        createdAt: FieldValue.serverTimestamp()
    };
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

export async function listVideoMessages(roomId: string, limit = 50, cursor?: FirebaseFirestore.DocumentSnapshot) {
    let q = db.collection('rooms').doc(roomId).collection('messages')
        .where('type', '==', 'video')
        .orderBy('createdAt', 'desc').limit(limit);
    if (cursor) q = q.startAfter(cursor);
    const snap = await q.get();
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const nextCursor = snap.docs.length ? snap.docs.at(-1) : undefined;
    return { items, nextCursor };
}