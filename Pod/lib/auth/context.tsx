import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '../supabase/client';
import { signInWithKakao as kakaoSignIn } from './kakao';
import { Session } from '@supabase/supabase-js';

interface AuthContextType {
  session: Session | null;
  loading: boolean;
  signInWithKakao: () => Promise<void>;
  signOut: () => Promise<void>;
  user: any;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize session on app load
  useEffect(() => {
    const initSession = async () => {
      try {
        // Check for stored session
        const storedToken = await SecureStore.getItemAsync('session_token');
        if (storedToken) {
          const { data, error } = await supabase.auth.getSession();
          if (!error && data.session) {
            setSession(data.session);
          }
        }
      } catch (error) {
        console.error('Failed to restore session:', error);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        if (session?.access_token) {
          await SecureStore.setItemAsync('session_token', session.access_token);
        } else {
          await SecureStore.deleteItemAsync('session_token');
        }
      }
    );

    return () => subscription?.unsubscribe();
  }, []);

  const signInWithKakao = async () => {
    await kakaoSignIn();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    await SecureStore.deleteItemAsync('session_token');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        loading,
        signInWithKakao,
        signOut,
        user: session?.user || null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
