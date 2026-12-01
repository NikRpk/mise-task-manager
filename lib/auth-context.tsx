'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User as SupabaseUser, AuthChangeEvent } from '@supabase/supabase-js';
import {
  createClient,
  clearBrowserHostOnlySupabaseCookies,
  getBolmsoUserProfile,
} from './supabase/client';
import { User } from '@/types';
import { logger } from './logger';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function toAppUser(supabaseUser: SupabaseUser | null): User | null {
  if (!supabaseUser) return null;

  const meta = supabaseUser.user_metadata || {};

  return {
    uid: supabaseUser.id,
    email: supabaseUser.email || null,
    displayName: meta.full_name || meta.name || supabaseUser.email?.split('@')[0] || 'User',
    photoURL: meta.avatar_url || meta.picture || null,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    let active = true;
    clearBrowserHostOnlySupabaseCookies(true);

    async function resolveSessionUser(nextSession: Session | null) {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession?.user) {
        setUser(null);
        setLoading(false);
        return;
      }
      const shared = await getBolmsoUserProfile(supabase, nextSession.user);
      if (!active) return;
      setUser(
        shared
          ? {
              uid: shared.id,
              email: shared.email,
              displayName: shared.displayName,
              photoURL: shared.avatarUrl,
            }
          : toAppUser(nextSession.user)
      );
      setLoading(false);
    }

    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      void resolveSessionUser(data.session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, nextSession: Session | null) => {
        void resolveSessionUser(nextSession);
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      // Browser navigates away to Google immediately; no local state to update here.
    } catch (error) {
      logger.error('Error signing in with Google', error as Error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      logger.info('User signed in with email successfully');
    } catch (error) {
      logger.error('Error signing in with email', error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email: string, password: string, displayName?: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: displayName || email.split('@')[0] },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      logger.info('User signed up with email successfully');
    } catch (error) {
      logger.error('Error signing up with email', error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setSession(null);
    } catch (error) {
      logger.error('Error signing out', error as Error, { uid: user?.uid });
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
