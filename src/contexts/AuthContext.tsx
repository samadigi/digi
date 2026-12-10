import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { demoStore } from '../lib/demoStore';
import { toAuthEmail } from '../lib/identity';
import type { UserProfile } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Automatic Local Demo Mode when .env.local Firebase config is not set yet
    if (!isFirebaseConfigured || !auth || !db) {
      const uid = demoStore.getSessionUid();
      if (uid) {
        const found = demoStore.getUsers().find((u) => u.uid === uid && u.status === 'active');
        if (found) {
          const { password: _p, ...userProfile } = found;
          setProfile(userProfile);
        } else {
          demoStore.setSessionUid(null);
        }
      }
      setLoading(false);
      return;
    }

    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setFirebaseUser(user);

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      const userRef = doc(db!, 'users', user.uid);
      unsubscribeProfile = onSnapshot(
        userRef,
        async (snapshot) => {
          if (!snapshot.exists()) {
            setAuthError(
              'Akun Anda belum terdaftar di sistem SAMA DIGI LMS. Hubungi Admin untuk aktivasi.'
            );
            setProfile(null);
            setLoading(false);
            await signOut(auth!);
            return;
          }

          const data = snapshot.data() as Omit<UserProfile, 'uid'>;
          const fullProfile: UserProfile = {
            uid: snapshot.id,
            ...data,
          };

          if (fullProfile.status !== 'active') {
            setAuthError(
              'Akun Anda sedang dinonaktifkan. Silakan hubungi Admin SAMA DIGI.'
            );
            setProfile(null);
            setLoading(false);
            await signOut(auth!);
            return;
          }

          setAuthError(null);
          setProfile(fullProfile);
          setLoading(false);
        },
        (err) => {
          console.error('Error loading user profile:', err);
          setAuthError('Gagal memuat profil akun. Periksa koneksi atau Firestore Security Rules.');
          setProfile(null);
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const login = async (identifier: string, password: string) => {
    setAuthError(null);
    const authEmail = toAuthEmail(identifier);
    if (!isFirebaseConfigured || !auth) {
      const demoProfile = demoStore.login(authEmail, password);
      setProfile(demoProfile);
      return;
    }
    await signInWithEmailAndPassword(auth, authEmail, password);
  };

  const logout = async () => {
    setAuthError(null);
    if (!isFirebaseConfigured || !auth) {
      demoStore.setSessionUid(null);
      setProfile(null);
      return;
    }
    await signOut(auth);
  };

  const requestPasswordReset = async (email: string) => {
    if (!isFirebaseConfigured || !auth) {
      const exists = demoStore
        .getUsers()
        .some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!exists) throw new Error('Email tidak ditemukan di daftar akun demo.');
      return;
    }
    await sendPasswordResetEmail(auth, email.trim());
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        authError,
        clearAuthError: () => setAuthError(null),
        login,
        logout,
        requestPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
