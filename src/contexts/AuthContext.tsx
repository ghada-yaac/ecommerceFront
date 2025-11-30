// src/contexts/AuthContext.tsx → VERSION FINALE & PARFAITE
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginRequest, RegisterRequest, ApiError } from '@/types';
import { authApi } from '@/services/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Chargement de l'utilisateur depuis localStorage au démarrage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await authApi.login(credentials);
      // Ton backend renvoie directement l'objet User (pas { user: ... })
      const userData: User = response.data;

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      toast.success('Connexion réussie !');
    } catch (error) {
      const err = error as ApiError;
      toast.error(err.response?.data?.message || 'Identifiants incorrects');
      throw error;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      const response = await authApi.register(data);
      const userData: User = response.data;

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      toast.success('Compte créé avec succès ! Bienvenue !');
    } catch (error) {
      const err = error as ApiError;
      toast.error(err.response?.data?.message || 'Erreur lors de l\'inscription');
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    toast.success('Déconnexion réussie');
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};