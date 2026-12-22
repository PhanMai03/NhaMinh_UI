import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { realtimeClient } from '../api/realtimeClient';
import { useAuth } from './AuthContext';

const RealtimeContext = createContext({ connected: false });

export function RealtimeProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [connected, setConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      realtimeClient.stop();
      setConnected(false);
      return undefined;
    }

    const unsubscribe = realtimeClient.onEvent((name, detail) => {
      if (name === 'nhaminh:realtime-status') setConnected(Boolean(detail?.connected));
      if (name === 'nhaminh:chat-message' && detail && typeof detail === 'object') setLastMessage(detail);
    });
    realtimeClient.start();
    return () => {
      unsubscribe();
      realtimeClient.stop();
    };
  }, [isAuthenticated]);

  const value = useMemo(() => ({ connected, lastMessage }), [connected, lastMessage]);
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export const useRealtime = () => useContext(RealtimeContext);
