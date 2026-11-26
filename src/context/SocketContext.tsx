import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface SocketContextValue {
  socket: Socket | null;
  liveToast: { title: string; body: string } | null;
  dismissToast: () => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser, getIdToken, refreshNotifications } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [socketState, setSocketState] = useState<Socket | null>(null);
  const [liveToast, setLiveToast] = useState<{ title: string; body: string } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const token = firebaseUser ? await getIdToken() : null;
      if (!active) return;

      const sock = io({
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
      });

      sock.on('notification:new', (payload: { title: string; body: string }) => {
        setLiveToast({ title: payload.title, body: payload.body });
        refreshNotifications();
      });

      socketRef.current = sock;
      setSocketState(sock);
    })();

    return () => {
      active = false;
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocketState(null);
    };
  }, [firebaseUser, getIdToken, refreshNotifications]);

  return (
    <SocketContext.Provider
      value={{
        socket: socketState,
        liveToast,
        dismissToast: () => setLiveToast(null),
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
}
