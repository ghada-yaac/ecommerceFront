import axios from 'axios';
import type {
  User,
  Produit,
  Categorie,
  Panier,
  Commande,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from '@/types';

const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth endpoints
export const authApi = {
  login: (credentials: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', credentials),
  register: (data: RegisterRequest) =>
    api.post<AuthResponse>('/auth/register', data),
};

// Catalog endpoints
export const catalogApi = {
  getProduits: () => api.get<Produit[]>('/catalog/produits'),
  getProduit: (id: number) => api.get<Produit>(`/catalog/produits/${id}`),
  getCategories: () => api.get<Categorie[]>('/catalog/categories'),
  getCategorie: (id: number) => api.get<Categorie>(`/catalog/categories/${id}`),
  getProduitsByCategorie: (id: number) =>
    api.get<Produit[]>(`/catalog/categories/${id}/produits`),
  getProduitsParCategorie: (categorieId: number) => 
    api.get<Produit[]>(`catalog/categories/${categorieId}/produits`),
};

// Panier endpoints
export const panierApi = {
  getPanier: (userId: number) =>
    api.get<Panier>('/panier', { params: { userId } }),
  addToCart: (userId: number, produitId: number, quantite: number = 1) =>
    api.post('/panier/add', { userId, produitId, quantite }),
  updateQuantity: (userId: number, produitId: number, quantite: number) =>
    api.post<Panier>('/panier/update', { userId, produitId, quantite }),
  removeFromCart: (userId: number, produitId: number) =>
    api.post<Panier>('/panier/remove', { userId, produitId }),
  clearCart: (userId: number) =>
    api.post('/panier/clear', { userId }),
};

// Commande endpoints
export const commandeApi = {
  passerCommande: (userId: number, adresse?: string, telephone?: string) =>
    api.post<{ commande: Commande; message: string }>('/commandes', {
      userId,
      adresse,
      telephone,
    }),
  getMesCommandes: (userId: number) =>
    api.get<Commande[]>('/commandes/mes-commandes', { params: { userId } }),
};

// Client endpoints
export const clientApi = {
  getMesCommandes: (userId: number) =>
    api.get<Commande[]>('/client/mes-commandes', { params: { userId } }),
  getCommande: (id: number, userId: number) =>
    api.get<Commande>(`/client/commande/${id}`, { params: { userId } }),
};

// Admin endpoints
export const adminApi = {
  getProduits: () => api.get<Produit[]>('/admin/produits'),
  saveProduit: (data: {
    idProduit?: number;
    nom: string;
    description?: string;
    prixUnitaire: number;
    qteStock: number;
    categorieId?: number;
  }) => api.post<Produit>('/admin/produits', data),
  deleteProduit: (id: number) => api.delete(`/admin/produits/${id}`),
  getCommandes: () => api.get<Commande[]>('/admin/commandes'),
  getStats: () =>
    api.get<{
      totalProduits: number;
      totalCommandes: number;
      chiffreAffaires: number;
    }>('/admin/stats'),
};

// Payment endpoints
export const paymentApi = {
  createPaymentIntent: (montant: number) =>
    api.post<{ clientSecret: string }>('/payment/create', { montant }),
};

export default api;
