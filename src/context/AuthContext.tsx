import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleAuthProvider } from '../lib/firebase';
import {
  ensureUserProfile,
  fetchUserNotifications,
  fetchWishlistIds,
  toggleWishlistItem,
  updateUserProfileFields,
} from '../services/marketplaceService';
import type { NotificationItem, UserProfile, UserRole } from '../types/marketplace';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  wishlistIds: string[];
  notifications: NotificationItem[];
  unreadCount: number;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  switchActiveRole: (role: UserRole) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadUserContext = useCallback(async (user: User) => {
    const prof = await ensureUserProfile(
      user.uid,
      user.displayName || user.email?.split('@')[0] || 'Member',
      user.email || ''
    );
    setProfile(prof);

    const adminEmailMatch =
      user.email === 'dhruvchauhan2462@gmail.com' && user.emailVerified;
    let adminDocMatch = false;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      adminDocMatch = adminSnap.exists();
    } catch {
      adminDocMatch = false;
    }
    setIsAdmin(adminEmailMatch || adminDocMatch);

    const [wl, notifs] = await Promise.all([
      fetchWishlistIds(user.uid),
      fetchUserNotifications(user.uid),
    ]);
    setWishlistIds(wl);
    setNotifications(notifs);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await loadUserContext(user);
        } catch (err) {
          console.error('Failed loading profile:', err);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
        setWishlistIds([]);
        setNotifications([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadUserContext]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleAuthProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const switchActiveRole = async (role: UserRole) => {
    if (!firebaseUser || !profile) return;
    if (role === 'admin') {
      setProfile({ ...profile, activeRole: 'admin' });
      return;
    }
    const nextRoles = profile.roles.includes(role) ? profile.roles : [...profile.roles, role];
    await updateUserProfileFields(firebaseUser.uid, {
      activeRole: role,
      roles: nextRoles,
    });
    setProfile({ ...profile, activeRole: role, roles: nextRoles });
  };

  const toggleWishlist = async (productId: string) => {
    if (!firebaseUser) {
      await signInWithGoogle();
      return;
    }
    const isSaved = wishlistIds.includes(productId);
    await toggleWishlistItem(firebaseUser.uid, productId, isSaved);
    setWishlistIds((prev) =>
      isSaved ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const refreshProfile = async () => {
    if (firebaseUser) await loadUserContext(firebaseUser);
  };

  const refreshNotifications = async () => {
    if (firebaseUser) {
      const notifs = await fetchUserNotifications(firebaseUser.uid);
      setNotifications(notifs);
    }
  };

  const getIdToken = async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        isAdmin,
        authReady,
        wishlistIds,
        notifications,
        unreadCount,
        signInWithGoogle,
        logout,
        switchActiveRole,
        toggleWishlist,
        refreshProfile,
        refreshNotifications,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
