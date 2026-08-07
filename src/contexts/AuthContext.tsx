import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

// User type based on Supabase auth user
interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  avatar?: string;
}

// Session type
interface Session {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  expires_at?: number;
  token_type: string;
  user: User;
}

// Profile from profiles table
interface ProfileData {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
}

// Auth context type
interface AuthContextType {
  user: User | null;
  profile: ProfileData | null;
  session: Session | null;
  loading: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name?: string, phone?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to extract user from Supabase user
function extractUser(supabaseUser: import("@supabase/supabase-js").User | null): User | null {
  if (!supabaseUser) return null;
  
  const metadata = supabaseUser.user_metadata || {};
  
  return {
    id: supabaseUser.id,
    email: supabaseUser.email || "",
    name: metadata.full_name || metadata.name,
    phone: metadata.phone,
    avatar: metadata.avatar_url || metadata.picture,
  };
}

// Fetch profile from profiles table
async function fetchProfile(userId: string): Promise<ProfileData | null> {
  if (!supabase) return null;
  
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  
  if (error || !data) return null;
  return data as ProfileData;
}

// Create profile in profiles table
async function createProfile(userId: string, fullName: string, email: string, phone?: string): Promise<boolean> {
  if (!supabase) return false;
  
  const { error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      full_name: fullName,
      email: email,
      phone: phone || null,
    });
  
  return !error;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Refresh profile from database
  const refreshProfile = async () => {
    if (!supabase || !user) return;
    
    const profileData = await fetchProfile(user.id);
    setProfile(profileData);
  };

  // Auto-restore session on startup
  useEffect(() => {
    const initializeAuth = async () => {
      if (!supabase) {
        console.warn("Supabase client not initialized - missing env vars");
        setLoading(false);
        return;
      }

      try {
        // Get current session
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        
        if (currentSession) {
          setSession(currentSession as unknown as Session);
          setUser(extractUser(currentSession.user));
          
          // Fetch profile from database
          const profileData = await fetchProfile(currentSession.user.id);
          setProfile(profileData);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth state changes
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, newSession) => {
          console.log("Auth state change:", event);
          
          if (newSession) {
            setSession(newSession as unknown as Session);
            setUser(extractUser(newSession.user));
            
            // Fetch profile from database
            const profileData = await fetchProfile(newSession.user.id);
            setProfile(profileData);
          } else {
            setSession(null);
            setUser(null);
            setProfile(null);
          }
          
          setLoading(false);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // Login function
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: "Authentication service not configured." };
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setLoading(false);
        return { success: false, error: error.message };
      }

      if (data.session) {
        setSession(data.session as unknown as Session);
        setUser(extractUser(data.user));
        
        // Fetch profile from database
        const profileData = await fetchProfile(data.user.id);
        setProfile(profileData);
      }

      setLoading(false);
      return { success: true };
    } catch (error) {
      setLoading(false);
      return { success: false, error: "An unexpected error occurred during login." };
    }
  };

  // Register function
  const register = async (email: string, password: string, name?: string, phone?: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: "Authentication service not configured." };
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name || "",
            phone: phone || "",
          },
        },
      });

      if (error) {
        setLoading(false);
        return { success: false, error: error.message };
      }

      // If user was created successfully but needs email confirmation
      if (data.user && !data.session) {
        setLoading(false);
        // User was created but needs email confirmation
        return { success: true };
      }

      if (data.session && data.user) {
        setSession(data.session as unknown as Session);
        setUser(extractUser(data.user));
        
        // Create profile in database
        await createProfile(data.user.id, name || "", email, phone);
        
        // Fetch the newly created profile
        const profileData = await fetchProfile(data.user.id);
        setProfile(profileData);
      }

      setLoading(false);
      return { success: true };
    } catch (error) {
      setLoading(false);
      return { success: false, error: "An unexpected error occurred during registration." };
    }
  };

  // Logout function
  const logout = async () => {
    if (!supabase) return;

    try {
      await supabase.auth.signOut();
      setSession(null);
      setUser(null);
      setProfile(null);
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // Forgot password function
  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      return { success: false, error: "Authentication service not configured." };
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      setLoading(false);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      setLoading(false);
      return { success: false, error: "An unexpected error occurred." };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        isLoading: loading,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
        forgotPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
