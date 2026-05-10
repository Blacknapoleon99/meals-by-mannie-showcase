"use client";

import { useState, useEffect, createContext, useContext } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase-client';
import { useToast } from '@/hooks/use-toast';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useAuthProvider(): AuthContextType {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadUserProfile = async (supabaseUser: User) => {
    try {
      console.log('[Auth] Loading profile for user:', supabaseUser.id, supabaseUser.email);
      
      const supabase = createClient();
      console.log('[Auth] Supabase client created, about to query profiles table');
      
      // Try to get the profile, but don't let it hang
      let profile = null;
      let profileError = null;
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', supabaseUser.id)
          .single();
        
        profile = data;
        profileError = error;
        console.log('[Auth] Profile query completed:', { profile, error });
      } catch (queryError) {
        console.log('[Auth] Profile query failed:', queryError);
        profileError = queryError;
      }

      // Create user object regardless of profile query result
      const authUser: AuthUser = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: profile?.full_name || supabaseUser.email?.split('@')[0] || 'User',
        role: profile?.role || 'user'
      };

      console.log('[Auth] Setting user state:', authUser);
      setUser(authUser);
      console.log('[Auth] User state set successfully');
      
      // Always set loading to false
      setLoading(false);
      console.log('[Auth] Loading set to false');
      
    } catch (error) {
      console.error('Error in loadUserProfile:', error);
      // Create a basic user object even if everything fails
      const authUser: AuthUser = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: supabaseUser.email?.split('@')[0] || 'User',
        role: 'user'
      };
      setUser(authUser);
      setLoading(false);
      console.log('[Auth] Fallback user created and loading set to false');
    }
  };

  useEffect(() => {
    console.log('[Auth] Initializing auth provider...');
    
    const supabase = createClient();
    
    // Add a timeout fallback to prevent infinite loading
    const loadingTimeout = setTimeout(() => {
      console.log('[Auth] Loading timeout reached, forcing loading to false');
      setLoading(false);
    }, 10000); // 10 second timeout
    
    // Get initial session
    const getInitialSession = async () => {
      try {
        console.log('[Auth] Getting initial session...');
        const { data: { session } } = await supabase.auth.getSession();
        console.log('[Auth] Initial session result:', session ? 'Session exists' : 'No session');
        
        setSession(session);
        if (session?.user) {
          console.log('[Auth] User found in initial session, loading profile...');
          await loadUserProfile(session.user);
        } else {
          console.log('[Auth] No user in initial session');
        }
      } catch (error) {
        console.error('[Auth] Error getting initial session:', error);
      } finally {
        console.log('[Auth] Setting loading to false after initial session check');
        setLoading(false);
        clearTimeout(loadingTimeout);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[Auth] Auth state change:', event, session ? 'Session exists' : 'No session');
        setSession(session);
        
        if (session?.user) {
          console.log('[Auth] User found in session, loading profile...');
          await loadUserProfile(session.user);
          // Loading state is now managed in loadUserProfile
        } else {
          console.log('[Auth] Clearing user state');
          setUser(null);
          setLoading(false);
        }
        
        clearTimeout(loadingTimeout);
      }
    );

    return () => {
      subscription.unsubscribe();
      clearTimeout(loadingTimeout);
    };
  }, []);

  const signUp = async (email: string, password: string, fullName?: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('[Auth] Attempting sign up for:', email);
      setLoading(true);

      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || email.split('@')[0],
          },
        },
      });

      if (error) {
        console.error('[Auth] Sign up error:', error);
        setLoading(false);
        return { success: false, error: error.message };
      }

      if (data.user && !data.session) {
        // Email confirmation required
        toast({
          title: "Check your email",
          description: "We've sent you a confirmation link to verify your email address.",
        });
        setLoading(false);
        return { success: true };
      }

      if (data.session) {
        // Auto-confirmed, user is signed in
        console.log('[Auth] User auto-confirmed and signed in');
        setLoading(false);
        return { success: true };
      }

      setLoading(false);
      return { success: true };
    } catch (error: any) {
      console.error('[Auth] Sign up error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'An unexpected error occurred' };
    }
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('[Auth] Setting loading to true for sign in');
      setLoading(true);

      const supabase = createClient();
      // Use regular Supabase authentication for all users
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log('[Auth] Supabase auth result:', { data: !!data, error: error?.message });

      if (error) {
        console.log('[Auth] Sign in failed, setting loading to false');
        setLoading(false);
        return { success: false, error: error.message };
      }

      console.log('[Auth] Sign in successful, loading will be managed by auth state change');
      return { success: true };
    } catch (error: any) {
      console.log('[Auth] Sign in error, setting loading to false');
      setLoading(false);
      return { success: false, error: error.message || 'An unexpected error occurred' };
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      console.log('[Auth] Attempting sign out');
      setLoading(true);

      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error('[Auth] Sign out error:', error);
        toast({
          title: "Error signing out",
          description: error.message,
          variant: "destructive",
        });
      } else {
        console.log('[Auth] Sign out successful');
        toast({
          title: "Signed out successfully",
          description: "You have been signed out of your account.",
        });
      }
    } catch (error: any) {
      console.error('[Auth] Sign out error:', error);
      toast({
        title: "Error signing out",
        description: error.message || 'An unexpected error occurred',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('[Auth] Attempting Google sign in');
      setLoading(true);

      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        console.error('[Auth] Google sign in error:', error);
        setLoading(false);
        return { success: false, error: error.message };
      }

      console.log('[Auth] Google sign in initiated');
      return { success: true };
    } catch (error: any) {
      console.error('[Auth] Google sign in error:', error);
      setLoading(false);
      return { success: false, error: error.message || 'An unexpected error occurred' };
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
  };
}