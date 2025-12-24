import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

export interface AuthUser {
  id: string;
  email: string;
  user_metadata?: Record<string, unknown>;
  created_at?: string;
}

export interface AuthError {
  message: string;
  code?: string;
}

// Dynamic URL Helper
const getURL = () => {
  let url = process?.env?.NEXT_PUBLIC_VERCEL_URL ?? 
           process?.env?.NEXT_PUBLIC_SITE_URL ?? 
           'http://localhost:3000'
  
  // Handle undefined or null url
  if (!url) {
    url = 'http://localhost:3000';
  }
  
  // Ensure url has protocol
  url = url.startsWith('http') ? url : `https://${url}`
  
  // Ensure url ends with slash
  url = url.endsWith('/') ? url : `${url}/`
  
  return url
}

// Sign up with email and password
export async function signUpWithEmail(email: string, password: string, fullName?: string) {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${getURL()}auth/callback`
      }
    });

    if (error) {
      return { user: null, error };
    }

    return { user: data.user, error: null };
  } catch (error: unknown) {
    return { 
      user: null, 
      error: { message: error instanceof Error ? error.message : "An unexpected error occurred during sign up" } 
    };
  }
}

// Sign in with email and password
export async function signInWithEmail(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { user: null, session: null, error };
    }

    return { user: data.user, session: data.session, error: null };
  } catch (error: unknown) {
    return { 
      user: null, 
      session: null,
      error: { message: error instanceof Error ? error.message : "An unexpected error occurred during sign in" } 
    };
  }
}

// Sign in with Google
export async function signInWithGoogle() {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${getURL()}auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        }
      }
    });

    if (error) {
      return { error };
    }

    return { error: null, data };
  } catch (error: unknown) {
    return { 
      error: { message: error instanceof Error ? error.message : "An unexpected error occurred during Google sign in" } 
    };
  }
}

// Reset password
export async function resetPassword(email: string) {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${getURL()}auth/update-password`,
    });

    if (error) {
      return { error };
    }

    return { error: null };
  } catch (error: unknown) {
    return { 
      error: { message: error instanceof Error ? error.message : "An unexpected error occurred during password reset" } 
    };
  }
}

// Update password (after reset)
export async function updatePassword(newPassword: string) {
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      return { error };
    }

    return { error: null };
  } catch (error: unknown) {
    return { 
      error: { message: error instanceof Error ? error.message : "An unexpected error occurred during password update" } 
    };
  }
}

// Sign out
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      return { error };
    }

    return { error: null };
  } catch (error: unknown) {
    return { 
      error: { message: error instanceof Error ? error.message : "An unexpected error occurred during sign out" } 
    };
  }
}

// Get current user
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

// Get current session
export async function getCurrentSession(): Promise<Session | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

// Listen to auth state changes
export function onAuthStateChange(callback: (event: string, session: Session | null) => void) {
  return supabase.auth.onAuthStateChange(callback);
}

export const authService = {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  resetPassword,
  updatePassword,
  signOut,
  getCurrentUser,
  getCurrentSession,
  onAuthStateChange
};