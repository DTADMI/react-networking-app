import { db } from '../firebase.js';

export async function follow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new Error('Cannot follow yourself');
    const id = `${followerId}_${followingId}`;
    await db.collection('follows').doc(id).set({ followerId, followingId, createdAt: new Date() });
}

export async function unfollow(followerId: string, followingId: string) {
    const id = `${followerId}_${followingId}`;
    await db.collection('follows').doc(id).delete();
}