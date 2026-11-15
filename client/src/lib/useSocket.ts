import { useEffect, useMemo, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import { useFlags } from './flags'

export type UseSocketOptions = {
  autoConnect?: boolean
}

export function useSocket(opts: UseSocketOptions = {}) {
  const { ws_enabled } = useFlags()
  const [connected, setConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!ws_enabled) return
    if (socketRef.current) return

    const s = io('/', {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      autoConnect: opts.autoConnect ?? true,
      reconnection: true,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
      timeout: 5000,
    })

    socketRef.current = s

    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)

    s.on('connect', onConnect)
    s.on('disconnect', onDisconnect)

    return () => {
      s.off('connect', onConnect)
      s.off('disconnect', onDisconnect)
      s.disconnect()
      socketRef.current = null
    }
  }, [ws_enabled, opts.autoConnect])

  const api = useMemo(() => {
    return {
      socket: socketRef.current,
      isConnected: connected,
      joinRoom: (roomId: string) => socketRef.current?.emit('join', roomId),
      leaveRoom: (roomId: string) => socketRef.current?.emit('leave', roomId),
      on: <T = unknown>(event: string, cb: (payload: T) => void) => socketRef.current?.on(event, cb as any),
      off: <T = unknown>(event: string, cb: (payload: T) => void) => socketRef.current?.off(event, cb as any),
      emit: (event: string, payload?: unknown) => socketRef.current?.emit(event, payload as any),
    }
  }, [connected])

  return api
}
