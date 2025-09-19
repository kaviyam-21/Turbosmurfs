import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI, User, setAuthToken, removeAuthToken, getAuthToken } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  loginDummy: (user: User) => void;
  logout: () => void;
  register: (data: {
    username: string;
    email: string;
    password: string;
    role: 'student' | 'faculty';
    full_name?: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is authenticated on app start
  useEffect(() => {
    const initAuth = async () => {
      const token = getAuthToken();
      if (token) {
        try {
          const userData = await authAPI.getCurrentUser();
          setUser(userData);
        } catch (error) {
          // Fallback to locally stored user (for dummy login)
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            try {
              const parsed: User = JSON.parse(storedUser);
              setUser(parsed);
            } catch {
              removeAuthToken();
            }
          } else {
            removeAuthToken();
          }
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await authAPI.login({ username, password });
      setAuthToken(response.access_token);
      
      // Get user data after successful login
      const userData = await authAPI.getCurrentUser();
      setUser(userData);
      
      // Store user data in localStorage for persistence
      localStorage.setItem('user', JSON.stringify(userData));
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const loginDummy = (dummyUser: User) => {
    setAuthToken('dummy');
    setUser(dummyUser);
    localStorage.setItem('user', JSON.stringify(dummyUser));
  };

  const register = async (data: {
    username: string;
    email: string;
    password: string;
    role: 'student' | 'faculty';
    full_name?: string;
  }) => {
    try {
      await authAPI.register(data);
      // After successful registration, automatically log in
      await login(data.username, data.password);
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  };

  const logout = () => {
    removeAuthToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    loginDummy,
    logout,
    register,
  };

  return (
    <AuthContext.Provider value={value}>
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