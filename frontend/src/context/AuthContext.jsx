import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
} from 'firebase/auth';
import toast from 'react-hot-toast';
import {
  auth,
  googleProvider,
  githubProvider,
  isFirebaseConfigured,
} from '../lib/firebase.js';
import { api, setTokenProvider } from '../lib/api.js';

const AuthContext = createContext(null);

const DEMO_KEY = 'luffy_demo_user';

function makeDemoToken(user) {
  return btoa(JSON.stringify(user));
}

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoUser, setDemoUser] = useState(() => {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Provide the auth token to the API client.
  useEffect(() => {
    setTokenProvider(async () => {
      if (isFirebaseConfigured && auth?.currentUser) {
        return auth.currentUser.getIdToken();
      }
      const raw = localStorage.getItem(DEMO_KEY);
      return raw ? makeDemoToken(JSON.parse(raw)) : null;
    });
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const { data } = await api.post('/auth/verify');
      setProfile(data.user);
      return data.user;
    } catch (err) {
      console.error('Profile load failed', err);
      return null;
    }
  }, []);

  // Firebase auth listener.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      // Demo mode: derive profile from stored demo user.
      (async () => {
        if (demoUser) await loadProfile();
        setLoading(false);
      })();
      return undefined;
    }

    const unsub = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) await loadProfile();
      else setProfile(null);
      setLoading(false);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadProfile]);

  const signInWithProvider = useCallback(
    async (providerName) => {
      // Demo mode — no Firebase keys configured.
      if (!isFirebaseConfigured) {
        const user = {
          uid: `demo-${providerName}-${Math.random().toString(36).slice(2, 8)}`,
          name: providerName === 'github' ? 'Demo Dev' : 'Demo Student',
          email: `demo.${providerName}@luffy.ai`,
          provider: providerName,
        };
        localStorage.setItem(DEMO_KEY, JSON.stringify(user));
        setDemoUser(user);
        await loadProfile();
        toast.success('Signed in (Demo Mode)');
        return;
      }

      const provider = providerName === 'github' ? githubProvider : googleProvider;
      try {
        await signInWithPopup(auth, provider);
        await loadProfile();
        toast.success('Welcome to LUFFY AI');
      } catch (err) {
        console.error(err);
        toast.error(err.code === 'auth/popup-closed-by-user' ? 'Sign-in cancelled' : 'Sign-in failed');
      }
    },
    [loadProfile]
  );

  const signOut = useCallback(async () => {
    if (isFirebaseConfigured) {
      await fbSignOut(auth).catch(() => {});
    }
    localStorage.removeItem(DEMO_KEY);
    setDemoUser(null);
    setProfile(null);
    setFirebaseUser(null);
    toast('Signed out');
  }, []);

  const refreshProfile = useCallback(() => loadProfile(), [loadProfile]);

  const value = {
    loading,
    isFirebaseConfigured,
    isAuthenticated: Boolean(profile),
    user: profile,
    firebaseUser,
    demoUser,
    role: profile?.role || 'student',
    signInWithProvider,
    signOut,
    refreshProfile,
    setProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
