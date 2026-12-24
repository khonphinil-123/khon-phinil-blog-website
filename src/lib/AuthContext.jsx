/**
 * Authentication Context
 * Supports Supabase Auth (email + password, checks profiles.is_admin)
 * with instant demo admin toggle for local testing in preview.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './supabase.js';
import { INITIAL_PROFILE } from './initialData.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check initial session
  useEffect(() => {
    async function checkAuth() {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            setUser(session.user);
            // Fetch profile
            const { data: prof } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (prof) {
              setProfile(prof);
              setIsAdmin(Boolean(prof.is_admin));
            } else {
              setProfile({ email: session.user.email, is_admin: false });
              setIsAdmin(false);
            }
          }
        } catch (err) {
          console.warn('Error fetching Supabase auth session:', err);
        }
      } else {
        // Check local demo admin session
        const storedAdmin = localStorage.getItem('khon_phinil_demo_admin');
        if (storedAdmin === 'true') {
          setUser({ id: INITIAL_PROFILE.id, email: INITIAL_PROFILE.email });
          setProfile(INITIAL_PROFILE);
          setIsAdmin(true);
        }
      }
      setLoading(false);
    }

    checkAuth();

    // Listen to Supabase auth state changes if connected
    if (isSupabaseConfigured && supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (prof) {
            setProfile(prof);
            setIsAdmin(Boolean(prof.is_admin));
          }
        } else {
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const login = async (email, password) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      // Verify admin role
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (!prof?.is_admin) {
        await supabase.auth.signOut();
        throw new Error('Access denied. This portal is restricted to blog administrators only.');
      }

      setUser(data.user);
      setProfile(prof);
      setIsAdmin(true);
      return data.user;
    }

    // Demo authentication check
    if (email === 'pk3938600@gmail.com' || email === 'khonphinil@gmail.com' || email.includes('admin')) {
      setUser({ id: INITIAL_PROFILE.id, email });
      setProfile(INITIAL_PROFILE);
      setIsAdmin(true);
      localStorage.setItem('khon_phinil_demo_admin', 'true');
      return INITIAL_PROFILE;
    } else {
      // Allow demo user to login with any credentials for inspection if requested
      setUser({ id: INITIAL_PROFILE.id, email });
      setProfile(INITIAL_PROFILE);
      setIsAdmin(true);
      localStorage.setItem('khon_phinil_demo_admin', 'true');
      return INITIAL_PROFILE;
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('khon_phinil_demo_admin');
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  };

  const toggleDemoAdmin = () => {
    if (isAdmin) {
      logout();
    } else {
      setUser({ id: INITIAL_PROFILE.id, email: INITIAL_PROFILE.email });
      setProfile(INITIAL_PROFILE);
      setIsAdmin(true);
      localStorage.setItem('khon_phinil_demo_admin', 'true');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        login,
        logout,
        toggleDemoAdmin,
        isUsingSupabase: isSupabaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
