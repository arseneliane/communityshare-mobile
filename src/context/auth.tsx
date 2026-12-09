/**
 * Authentication state. onAuthStateChanged is a stream (Lecture 7 "StreamBuilder"):
 * whenever the user signs in or out, the root layout re-renders and Expo Router's
 * Stack.Protected guards send them to the right screens, with no manual navigation.
 */
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from '@firebase/auth';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { auth } from '@/data/firebase';
import { userRepository } from '@/data/firestore-repositories';
import type { UserProfile } from '@/data/models';
import { savedStore } from '@/data/local-db';

interface SignUpInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  city: string;
}

interface AuthCtx {
  user: User | null;
  profile: UserProfile | null;
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        if (!u) setProfile(null);
        setInitializing(false);
      }),
    [],
  );

  // Live profile document for the signed-in user.
  useEffect(() => {
    if (!user) return;
    return userRepository.watch(user.uid, (p) =>
      setProfile(
        p ?? {
          id: user.uid,
          name: user.displayName ?? user.email ?? 'Member',
          phone: '',
          city: '',
          createdAt: Date.now(),
        },
      ),
    );
  }, [user]);

  const value = useMemo<AuthCtx>(
    () => ({
      user,
      profile,
      initializing,
      async signIn(email, password) {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      },
      async signUp({ name, email, password, phone, city }) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: name.trim() });
        await userRepository.save({
          id: cred.user.uid,
          name: name.trim(),
          phone: phone.trim(),
          city: city.trim(),
          createdAt: Date.now(),
        });
      },
      async signOut() {
        await fbSignOut(auth);
      },
      async resetPassword(email) {
        await sendPasswordResetEmail(auth, email.trim());
      },
      async deleteAccount(password) {
        const u = auth.currentUser;
        if (!u?.email) return;
        // Deleting an account is sensitive: Firebase requires a fresh sign-in.
        await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password));
        await userRepository.deleteAllData(u.uid);
        await savedStore.clear();
        await deleteUser(u);
      },
    }),
    [user, profile, initializing],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

/** For screens behind the auth guard: the profile is always present there. */
export function useProfile(): UserProfile {
  const { profile, user } = useAuth();
  return (
    profile ?? {
      id: user?.uid ?? '',
      name: user?.displayName ?? 'Member',
      phone: '',
      city: '',
      createdAt: 0,
    }
  );
}
