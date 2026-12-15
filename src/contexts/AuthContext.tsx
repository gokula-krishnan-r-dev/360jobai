import React, { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import { supabase } from '@/db/supabase';
import type { User, Session } from '@supabase/supabase-js';
import type { Profile } from '@/types/types';
import { getProfile } from '@/lib/api';
import { initOneSignal, oneSignalLogin, oneSignalLogout } from '@/lib/oneSignal';

// Key used to stash a session-only (non-remembered) token in sessionStorage
const SESSION_ONLY_KEY = 'sb_session_only_token';

/** Move the Supabase auth entry from localStorage → sessionStorage (session-only mode). */
function migrateToSessionStorage() {
  const lsKey = Object.keys(localStorage).find(
    k => k.startsWith('sb-') && k.endsWith('-auth-token'),
  );
  if (!lsKey) return;
  const value = localStorage.getItem(lsKey);
  if (!value) return;
  sessionStorage.setItem(SESSION_ONLY_KEY, value);
  localStorage.removeItem(lsKey);
}

/** Restore a session-only token from sessionStorage into Supabase. */
async function restoreSessionOnlyToken() {
  const raw = sessionStorage.getItem(SESSION_ONLY_KEY);
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw) as { access_token: string; refresh_token: string };
    if (parsed.access_token && parsed.refresh_token) {
      await supabase.auth.setSession({
        access_token: parsed.access_token,
        refresh_token: parsed.refresh_token,
      });
    }
  } catch {
    sessionStorage.removeItem(SESSION_ONLY_KEY);
  }
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  /** True once getSession() has returned — use this to guard protected routes */
  sessionResolved: boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

// Safe default so useContext never returns undefined (handles HMR re-renders)
const defaultContext: AuthContextType = {
  user: null,
  session: null,
  profile: null,
  loading: false,
  sessionResolved: false,
  signIn: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
};

const AuthContext = createContext<AuthContextType>(defaultContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  // Start as FALSE — public pages (Home, Jobs, etc.) render immediately without
  // waiting for Supabase. RequireAuth gates flip to show a spinner only on
  // protected routes where the session truly matters.
  const [loading, setLoading] = useState(false);
  // Tracks whether we have definitively resolved the session (true once getSession returns)
  const [sessionResolved, setSessionResolved] = useState(false);

  const loadProfile = async (userId: string) => {
    try {
      const p = await getProfile(userId);
      setProfile(p);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    // Initialise OneSignal once the app mounts
    initOneSignal();

    // Fire getSession immediately — don't wait for restoreSessionOnlyToken.
    // restoreSessionOnlyToken is only needed for "remember me = off" users who have
    // a token in sessionStorage; for everyone else it's a no-op that was adding
    // latency before getSession could even start.
    const init = async () => {
      await restoreSessionOnlyToken();
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setSessionResolved(true);
      if (session?.user) {
        // Identify the already-logged-in user to OneSignal
        oneSignalLogin(session.user.id);
        setLoading(true);
        loadProfile(session.user.id).finally(() => setLoading(false));
      }
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        oneSignalLogin(session.user.id);
        loadProfile(session.user.id);
      } else {
        // User signed out — remove OneSignal identity
        oneSignalLogout();
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string, rememberMe = true) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (!rememberMe) {
      // Move session from localStorage → sessionStorage so it clears on browser close
      migrateToSessionStorage();
    }
  }, []);

  const signOut = useCallback(async () => {
    sessionStorage.removeItem(SESSION_ONLY_KEY);
    oneSignalLogout();
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user.id);
  }, [user]);

  // Memoize the context value — prevents every consumer re-rendering on
  // unrelated state ticks (e.g. cursor moves, unrelated context updates).
  const value = useMemo(
    () => ({ user, session, profile, loading, sessionResolved, signIn, signOut, refreshProfile }),
    [user, session, profile, loading, sessionResolved, signIn, signOut, refreshProfile],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
