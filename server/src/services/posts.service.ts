import { db } from '../firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export async function createPost(authorId: string, content: string, media: string[] = []) {
    const ref = db.collection('posts').doc();
    const doc = {
        authorId,
        content,
        media,
        likes: 0,
        createdAt: FieldValue.serverTimestamp(),
    };
    await ref.set(doc);
    return { id: ref.id, ...doc };
}

export async function getUserFeed(uid: string, limit = 20, cursor?: FirebaseFirestore.DocumentSnapshot) {
    // Simple feed = posts by user + people they follow, ordered by createdAt desc
    const followsSnap = await db.collection('follows').where('followerId', '==', uid).get();
    const followingIds = followsSnap.docs.map(d => d.get('followingId'));
    const authors = Array.from(new Set([uid, ...followingIds]));

    let q = db.collection('posts').where('authorId', 'in', authors.slice(0, 10)) // Firestore in() <= 10
        .orderBy('createdAt', 'desc').limit(limit);
    if (cursor) q = q.startAfter(cursor);

    const snap = await q.get();
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const nextCursor = snap.docs.length ? snap.docs.at(-1) : undefined;
    return { items, nextCursor };
}