// src/types/index.ts → VERSION FINALE & PARFAITE
import type { AxiosError } from 'axios';

export type ApiError = AxiosError<{ message?: string }>;

// ───────────────────────────────────────────────
// USER
// ───────────────────────────────────────────────
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  role: 'CLIENT' | 'ADMIN';
}

// ───────────────────────────────────────────────
// CATÉGORIE
// ───────────────────────────────────────────────
export interface Categorie {
  idCategorie: number;
  designant: string;
  produits?: Produit[];
}

// ───────────────────────────────────────────────
// PRODUIT
// ───────────────────────────────────────────────
export interface Produit {
  idProduit: number;
  nom: string;
  description?: string;
  prixUnitaire: number;
  qteStock: number;
  categorie: Categorie;
  dateAchat?: string; // ou Date si tu préfères
}

// ───────────────────────────────────────────────
// ITEM PANIER
// ───────────────────────────────────────────────
export interface PanierItem {
  id: number;
  produit: Produit;
  quantite: number;
  // prixUnitaire n'est pas renvoyé par le backend → on le calcule côté front
}

// ───────────────────────────────────────────────
// PANIER COMPLET
// ───────────────────────────────────────────────
export interface Panier {
  id: number;
  items: PanierItem[];
  total: number;           // renvoyé par le backend
  nombreArticles: number;  // renvoyé par le backend
}

// ───────────────────────────────────────────────
// LIGNE COMMANDE (dans une commande)
// ───────────────────────────────────────────────
export interface LigneCommande {
  id: number;
  produit: Produit;
  quantite: number;
  prixUnitaire: number;
}

// ───────────────────────────────────────────────
// COMMANDE
// ───────────────────────────────────────────────
export interface Commande {
  idCommande: number;
  dateCommande: string; // ISO string
  statut: string;       // ex: "EN_ATTENTE", "PAYEE", ...
  total: number;        // ton entité a un champ `total`
  adresse?: string;     // celui passé lors de la commande
  telephone?: string;
  lignesCommande: LigneCommande[];
  user: User;
}

// ───────────────────────────────────────────────
// AUTH
// ───────────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends Omit<LoginRequest, 'password'> {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  telephone?: string;
  adresse?: string;
}

// Le backend renvoie directement l'utilisateur (UserResponse → même forme que User)
export type AuthResponse = User;

// ───────────────────────────────────────────────
// AUTRES (si besoin plus tard)
// ───────────────────────────────────────────────
export interface Stats {
  totalProduits: number;
  totalCommandes: number;
  chiffreAffaires: number;
}