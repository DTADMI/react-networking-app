import { createAdapter } from '@socket.io/redis-adapter';
import { Server } from 'socket.io';
import { createClient } from 'redis'; // node-redis v4
import http from 'http';
import type { Express } from 'express';
import { config } from '../config.js';
import { verifyToken } from '../middleware/auth.js';
import { getFlags } from '../flags.js';

function parseCookie(header?: string): Record<string, string> {
    const out: Record<string, string> = {};
    if (!header) return out;
    header.split(';').forEach(part => {
        const [k, ...rest] = part.trim().split('=');
        out[k] = decodeURIComponent(rest.join('='));
    });
    return out;
}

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

    const flags = getFlags();

    io.use((socket, next) => {
        try {
            const cookies = parseCookie(socket.handshake.headers.cookie as string | undefined);
            const token = cookies[config.cookieName];
            if (flags.ws_auth_required) {
                if (!token) return next(new Error('Auth required'));
                const user = verifyToken(token);
                // @ts-expect-error augment at runtime
                socket.data.user = user;
            } else if (token) {
                try { 
                    // @ts-expect-error augment at runtime
                    socket.data.user = verifyToken(token); 
                } catch {
                    // ignore bad token
                }
            }
            next();
        } catch (e) {
            next(e as Error);
        }
    });

    io.on('connection', (socket) => {
        // Room membership with optional auth guard
        socket.on('join', (roomId: string) => {
            if (flags.ws_auth_required && !socket.data?.user) return;
            socket.join(roomId);
        });
        socket.on('leave', (roomId: string) => socket.leave(roomId));

        socket.on('message:create', async (payload: { roomId: string; content: string }) => {
            if (flags.ws_auth_required && !socket.data?.user) return;
            // TODO: persist message and include author metadata
            io.to(payload.roomId).emit('message:new', { roomId: payload.roomId, content: payload.content });
        });
    });

    return server;
}