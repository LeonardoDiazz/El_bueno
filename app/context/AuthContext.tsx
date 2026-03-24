import React, { createContext, useContext, useState, useEffect } from 'react';

// User Types
export type UserRole = 'Administrador' | 'Personal' | 'Estudiante';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  initials: string;
  phone?: string;
}

// Predefined users for the system
export const SYSTEM_USERS: Record<string, User> = {
  '20243ds135@utez.edu.mx': {
    id: 'user-001',
    email: '20243ds135@utez.edu.mx',
    name: 'Shanny Ramos',
    role: 'Administrador',
    initials: 'SR',
    phone: '777 890 1234'
  },
  '20243ds003@utez.edu.mx': {
    id: 'user-002',
    email: '20243ds003@utez.edu.mx',
    name: 'Valeria Lagunas',
    role: 'Personal',
    initials: 'VL',
    phone: '777 123 4567'
  },
  '20243ds004@utez.edu.mx': {
    id: 'user-003',
    email: '20243ds004@utez.edu.mx',
    name: 'Luis Castelar',
    role: 'Estudiante',
    initials: 'LC',
    phone: '777 567 8901'
  }
};

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('user');
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // In real implementation, this would call Supabase auth
    const foundUser = SYSTEM_USERS[email];
    
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('user', JSON.stringify(foundUser));
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const isAdmin = user?.role === 'Administrador';

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUserProfile, isAdmin }}>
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
