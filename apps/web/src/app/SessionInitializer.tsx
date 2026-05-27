'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';

export function SessionInitializer({ children }: { children: React.ReactNode }) {
  const { setAuth, setInitialized, isInitialized } = useAuthStore();

  useEffect(() => {
    async function initSession() {
      try {
        const res = await api.auth.refresh();
        if (res.success && res.accessToken) {
          setAuth(res.user, res.accessToken);
        }
      } catch (err) {
        // No active refresh token cookie, ignore
      } finally {
        setInitialized(true);
      }
    }
    initSession();
  }, [setAuth, setInitialized]);

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-semibold text-muted-foreground animate-pulse">Initializing ThireNex...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
