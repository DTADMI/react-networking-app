import { createAdapter } from '@socket.io/redis-adapter';
import { Server } from 'socket.io';
import { createClient } from 'redis'; // node-redis v4
import http from 'http';
import type { Express } from 'express';
import { config } from '../config.js';

export async function attachSocketServer(app: Express) {
    const server = http.createServer(app);
    const io = new Server(server, {
        cors: { origin: config.frontendOrigin, credentials: true },
        transports: ['websocket', 'polling'],
    });

    if (config.redis.host) {
        const pubClient = createClient({ url: `redis://${config.redis.host}:${config.redis.port}` });
        const subClient = pubClient.duplicate();
        await pubClient.connect();
        await subClient.connect();
        io.adapter(createAdapter(pubClient, subClient));
    }

    io.on('connection', (socket) => {
        // Authenticate user if you want (e.g., read cookie via a handshake or token)
        // For room membership:
        socket.on('join', (roomId: string) => socket.join(roomId));
        socket.on('leave', (roomId: string) => socket.leave(roomId));

        // Incoming message from client
        socket.on('message:create', async (payload: { roomId: string; content: string }) => {
            // Persist in Firestore
            // ... call your service e.g., sendMessage(roomId, userId, content)
            // Broadcast to room across all instances
            io.to(payload.roomId).emit('message:new', { /* message data */ });
        });
    });

    return server;
}