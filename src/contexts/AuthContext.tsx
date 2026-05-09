import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  companyName?: string;
  industry?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role?: 'admin' | 'user', companyName?: string, industry?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  allUsers: User[];
  deleteUser: (id: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function profileFromId(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error || !data) return null;
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role as 'admin' | 'user',
    companyName: data.company_name || undefined,
    industry: data.industry || undefined,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    // IMPORTANT: Set up listener FIRST, then get session
    // Never await inside onAuthStateChange callback
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        // Use setTimeout to avoid blocking the auth callback
        setTimeout(async () => {
          const profile = await profileFromId(session.user.id);
          setUser(profile);
          setLoading(false);
        }, 0);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await profileFromId(session.user.id);
        setUser(profile);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch all users when current user is admin
  useEffect(() => {
    if (user?.role === 'admin') {
      refreshUsers();
    }
  }, [user?.role]);

  const refreshUsers = async () => {
    const { data } = await supabase.from('profiles').select('*');
    if (data) {
      setAllUsers(data.map(d => ({
        id: d.id,
        name: d.name,
        email: d.email,
        role: d.role as 'admin' | 'user',
        companyName: d.company_name || undefined,
        industry: d.industry || undefined,
      })));
    }
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  const register = async (name: string, email: string, password: string, role: 'admin' | 'user' = 'user', companyName?: string, industry?: string) => {
    const isAdminCreating = user?.role === 'admin';

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role, company_name: companyName || '', industry: industry || '' },
      },
    });

    if (error) return { success: false, error: error.message };

    if (isAdminCreating && data.user) {
      await supabase.auth.refreshSession();
      await refreshUsers();
    }

    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const deleteUser = async (id: string) => {
    await supabase.from('profiles').delete().eq('id', id);
    setAllUsers(prev => prev.filter(u => u.id !== id));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, allUsers, deleteUser, refreshUsers }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
