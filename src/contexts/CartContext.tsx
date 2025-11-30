import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Panier } from '@/types';
import { panierApi } from '@/services/api';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';
import { AxiosError } from 'axios';

interface CartContextType {
  panier: Panier | null;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (produitId: number, quantite?: number) => Promise<void>;
  updateQuantity: (produitId: number, quantite: number) => Promise<void>;
  removeFromCart: (produitId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [panier, setPanier] = useState<Panier | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = async () => {
    if (!user) {
      setPanier(null);
      return;
    }
    try {
      setLoading(true);
      const response = await panierApi.getPanier(user.id);
      setPanier(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement du panier:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      refreshCart();
    } else {
      setPanier(null);
    }
  }, [user]);

  const addToCart = async (produitId: number, quantite: number = 1) => {
    if (!user) {
      toast.error('Veuillez vous connecter pour ajouter au panier');
      return;
    }
    try {
      await panierApi.addToCart(user.id, produitId, quantite);
      await refreshCart();
      toast.success('Produit ajouté au panier');
    }catch (error) {
  const err = error as AxiosError<{ message?: string }>;
  toast.error(err.response?.data?.message || 'Une erreur est survenue');
  throw error;
}
  };

  const updateQuantity = async (produitId: number, quantite: number) => {
    if (!user) return;
    try {
      const response = await panierApi.updateQuantity(user.id, produitId, quantite);
      setPanier(response.data);
    } catch (error) {
  const err = error as AxiosError<{ message?: string }>;
  toast.error(err.response?.data?.message || 'Une erreur est survenue');
  throw error;
}
  };

  const removeFromCart = async (produitId: number) => {
    if (!user) return;
    try {
      const response = await panierApi.removeFromCart(user.id, produitId);
      setPanier(response.data);
      toast.success('Produit retiré du panier');
    } catch (error) {
  const err = error as AxiosError<{ message?: string }>;
  toast.error(err.response?.data?.message || 'Une erreur est survenue');
  throw error;
}
  };

  const clearCart = async () => {
    if (!user) return;
    try {
      await panierApi.clearCart(user.id);
      await refreshCart();
      toast.success('Panier vidé');
    } catch (error) {
  const err = error as AxiosError<{ message?: string }>;
  toast.error(err.response?.data?.message || 'Une erreur est survenue');
  throw error;
}
  };

  const cartCount = panier?.nombreArticles || 0;

  return (
    <CartContext.Provider
      value={{
        panier,
        loading,
        refreshCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
