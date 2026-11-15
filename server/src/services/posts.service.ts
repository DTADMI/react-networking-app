import { db } from '../firebase.js';
import { FieldValue } from 'firebase-admin/firestore';

export type PostDoc = {
    authorId: string;
    content: string;
    media: string[];
    likes: number;
    createdAt: FirebaseFirestore.Timestamp | null;
}

export async function createPost(authorId: string, content: string, media: string[] = []) {
    const ref = db.collection('posts').doc();
    const doc: PostDoc = {
        authorId,
        content,
        media,
        likes: 0,
        createdAt: null,
    };
    await ref.set({ ...doc, createdAt: FieldValue.serverTimestamp() });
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

export async function getPostById(id: string) {
    const doc = await db.collection('posts').doc(id).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

export async function likePost(uid: string, postId: string) {
    const likeRef = db.collection('posts').doc(postId).collection('likes').doc(uid);
    await likeRef.set({ createdAt: FieldValue.serverTimestamp() });
    await db.collection('posts').doc(postId).update({ likes: FieldValue.increment(1) });
}

export async function unlikePost(uid: string, postId: string) {
    const likeRef = db.collection('posts').doc(postId).collection('likes').doc(uid);
    await likeRef.delete();
    await db.collection('posts').doc(postId).update({ likes: FieldValue.increment(-1) });
}

export async function addComment(uid: string, postId: string, content: string) {
    const ref = db.collection('comments').doc();
    const doc = {
        postId,
        authorId: uid,
        content,
        likes: 0,
        createdAt: FieldValue.serverTimestamp(),
    };
    await ref.set(doc);
    return { id: ref.id, ...doc };
}

export async function listComments(postId: string, limit = 20, cursor?: FirebaseFirestore.DocumentSnapshot) {
    let q = db.collection('comments').where('postId', '==', postId).orderBy('createdAt', 'desc').limit(limit);
    if (cursor) q = q.startAfter(cursor);
    const snap = await q.get();
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const nextCursor = snap.docs.length ? snap.docs.at(-1) : undefined;
    return { items, nextCursor };
}

export async function likeComment(uid: string, commentId: string) {
    const likeRef = db.collection('comments').doc(commentId).collection('likes').doc(uid);
    await likeRef.set({ createdAt: FieldValue.serverTimestamp() });
    await db.collection('comments').doc(commentId).update({ likes: FieldValue.increment(1) });
}

export async function unlikeComment(uid: string, commentId: string) {
    const likeRef = db.collection('comments').doc(commentId).collection('likes').doc(uid);
    await likeRef.delete();
    await db.collection('comments').doc(commentId).update({ likes: FieldValue.increment(-1) });
}