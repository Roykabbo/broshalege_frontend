'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth-store';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [, forceUpdate] = useState(0);
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (accessToken) {
      socketRef.current = io(process.env.NEXT_PUBLIC_API_URL!, {
        auth: { token: accessToken },
        transports: ['websocket'],
      });
      forceUpdate((n) => n + 1);
    } else {
      socketRef.current?.disconnect();
      socketRef.current = null;
      forceUpdate((n) => n + 1);
    }
    return () => {
      socketRef.current?.disconnect();
    };
  }, [accessToken]);

  return (
    <SocketContext.Provider value={socketRef.current}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
