'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth-store';

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const { setAccessToken, logout } = useAuthStore();

  useEffect(() => {
    setTimeout(async () => {
      const currentUser = useAuthStore.getState().user;
      const currentToken = useAuthStore.getState().accessToken;

      if (currentUser && !currentToken) {
        try {
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/v1/auth/refresh`,
            {},
            { withCredentials: true }
          );
          setAccessToken(res.data.data.access_token);
        } catch {
          logout();
          window.location.replace('/login');
          return;
        }
      }
      setIsReady(true);
    }, 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600" />
      </div>
    );
  }

  return <>{children}</>;
}
