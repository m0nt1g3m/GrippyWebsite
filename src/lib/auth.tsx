"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ApiError,
  getProfile,
  logoutRequest,
  refreshAccessToken,
  setAccessToken,
  setUnauthorizedHandler,
  signInRequest,
  signUpRequest,
  updateProfileRequest,
  uploadAvatarRequest,
} from "./api";
import type { User } from "./types";

type AuthStatus = "loading" | "authenticated" | "anonymous";

type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (email: string, username: string) => Promise<User>;
  uploadAvatar: (file: File) => Promise<User>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const restoreSession = useCallback(async () => {
    const token = await refreshAccessToken();
    if (!token) {
      setUser(null);
      setStatus("anonymous");
      return null;
    }

    try {
      const profile = await getProfile();
      setUser(profile);
      setStatus("authenticated");
      return profile;
    } catch {
      setAccessToken(null);
      setUser(null);
      setStatus("anonymous");
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    setUnauthorizedHandler(() => {
      if (cancelled) return;
      setUser(null);
      setStatus("anonymous");
    });

    void restoreSession();

    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, [restoreSession]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      // The backend stores emails lowercased and looks them up exactly.
      const normalizedEmail = email.trim().toLowerCase();

      try {
        await signInRequest(normalizedEmail, password);
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) {
          const profile = await restoreSession();
          if (profile) return;
        }
        throw error;
      }

      const profile = await getProfile();
      setUser(profile);
      setStatus("authenticated");
    },
    [restoreSession],
  );

  const signUp = useCallback(
    async (email: string, username: string, password: string) => {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedUsername = username.trim();

      await signUpRequest(normalizedEmail, normalizedUsername, password);
      await signIn(normalizedEmail, password);
    },
    [signIn],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const updateProfile = useCallback(async (email: string, username: string) => {
    const updated = await updateProfileRequest(email, username);
    setUser(updated);
    return updated;
  }, []);

  const uploadAvatar = useCallback(async (file: File) => {
    const updated = await uploadAvatarRequest(file);
    setUser(updated);
    return updated;
  }, []);

  const refreshUser = useCallback(async () => {
    const profile = await getProfile();
    setUser(profile);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      signIn,
      signUp,
      logout,
      updateProfile,
      uploadAvatar,
      refreshUser,
    }),
    [user, status, signIn, signUp, logout, updateProfile, uploadAvatar, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
