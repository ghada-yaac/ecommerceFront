// src/pages/ProductDetail.tsx → VERSION ULTIME + RECOMMANDATIONS
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Minus, Plus, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { catalogApi } from '@/services/api';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Produit } from '@/types';
import { toast } from 'sonner';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [produit, setProduit] = useState<Produit | null>(null);
  const [similaires, setSimilaires] = useState<Produit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSimilaires, setLoadingSimilaires] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (id) loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await catalogApi.getProduit(parseInt(id!));
      const prod = response.data;
      setProduit(prod);

      // Charger les produits similaires (même catégorie, sauf le produit actuel)
      if (prod.categorie?.idCategorie) {
        loadSimilaires(prod.categorie.idCategorie, prod.idProduit);
      }
    } catch (error) {
      console.error('Erreur chargement produit:', error);
      toast.error('Produit non trouvé');
    } finally {
      setLoading(false);
    }
  };

  const loadSimilaires = async (categorieId: number, currentId: number) => {
    try {
      setLoadingSimilaires(true);
      const res = await catalogApi.getProduitsParCategorie(categorieId);
      const filtered = (res.data || []).filter((p: Produit) => p.idProduit !== currentId);
      setSimilaires(filtered.slice(0, 8)); // max 8 recommandations
    } catch (err) {
      console.error('Erreur chargement produits similaires');
    } finally {
      setLoadingSimilaires(false);
    }
  };

  const handleAddToCart = async (produitId: number, qty: number = 1) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      await addToCart(produitId, qty);
      toast.success('Ajouté au panier !');
    } catch (err) {
      toast.error('Erreur ajout panier');
    }
  };

  const increment = () => produit && quantity < produit.qteStock && setQuantity(q => q + 1);
  const decrement = () => quantity > 1 && setQuantity(q => q - 1);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-10 w-40 mb-8" />
        <div className="grid lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!produit) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-3xl font-bold mb-6">Produit non trouvé</h2>
        <Button size="lg" onClick={() => navigate('/')}>
          Retour à la boutique
        </Button>
      </div>
    );
  }

  const inStock = produit.qteStock > 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Retour */}
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-10">
        <ArrowLeft className="mr-2 h-5 w-5" />
        Retour
      </Button>

      {/* Produit principal */}
      <div className="grid lg:grid-cols-2 gap-12 xl:gap-16 mb-20">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted shadow-2xl">
          <img
            src={`https://picsum.photos/seed/${produit.idProduit}/800/800`}
            alt={produit.nom}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            loading="lazy"
          />
          {!inStock && (
            <Badge variant="destructive" className="absolute top-6 left-6 text-lg px-6 py-3 font-bold">
              Rupture de stock
            </Badge>
          )}
          {inStock && produit.qteStock <= 5 && (
            <Badge variant="secondary" className="absolute top-6 left-6 text-lg px-6 py-3 bg-orange-600 text-white font-bold">
              Plus que {produit.qteStock} en stock !
            </Badge>
          )}
        </div>

        {/* Détails */}
        <div className="flex flex-col justify-center space-y-8">
          {produit.categorie && (
            <Badge variant="outline" className="w-fit text-sm font-bold px-4 py-2">
              {produit.categorie.designant}
            </Badge>
          )}

          <h1 className="text-5xl lg:text-6xl font-extrabold text-foreground leading-tight">
            {produit.nom}
          </h1>

          <div className="text-6xl font-extrabold text-primary">
            {produit.prixUnitaire.toFixed(2)} €
          </div>

          {produit.description && (
            <>
              <Separator className="my-8" />
              <div>
                <h2 className="text-2xl font-bold mb-4">Description</h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {produit.description}
                </p>
              </div>
              <Separator className="my-8" />
            </>
          )}

          <div className="flex items-center gap-3">
            <span className="font-medium text-lg">Stock :</span>
            {inStock ? (
              <Badge variant="default" className="bg-green-600 text-lg px-4 py-2">
                En stock ({produit.qteStock} disponibles)
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-lg px-4 py-2">Rupture</Badge>
            )}
          </div>

          {user && inStock ? (
            <div className="space-y-8 pt-8">
              <div className="flex items-center gap-8">
                <span className="text-xl font-semibold">Quantité :</span>
                <div className="flex items-center border-2 border-primary rounded-2xl overflow-hidden shadow-lg">
                  <Button variant="ghost" size="icon" onClick={decrement} disabled={quantity <= 1}>
                    <Minus className="h-6 w-6" />
                  </Button>
                  <span className="w-24 text-center text-2xl font-bold py-4">
                    {quantity}
                  </span>
                  <Button variant="ghost" size="icon" onClick={increment} disabled={quantity >= produit.qteStock}>
                    <Plus className="h-6 w-6" />
                  </Button>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full text-xl py-10 font-bold shadow-2xl hover:shadow-3xl transition-all bg-primary hover:bg-primary/90"
                onClick={() => handleAddToCart(produit.idProduit, quantity)}
              >
                <ShoppingCart className="mr-3 h-8 w-8" />
                Ajouter au panier
              </Button>
            </div>
          ) : user ? (
            <Button disabled size="lg" className="w-full py-10 text-xl opacity-60">
              Indisponible
            </Button>
          ) : (
            <Button size="lg" className="w-full py-10 text-xl" onClick={() => navigate('/auth')}>
              Se connecter pour commander
            </Button>
          )}
        </div>
      </div>

      {/* SECTION RECOMMANDATIONS */}
      {similaires.length > 0 && (
        <div className="mt-24">
          <div className="flex items-center gap-4 mb-10">
            <Package className="h-10 w-10 text-primary" />
            <h2 className="text-4xl font-extrabold">
              Vous aimerez aussi
            </h2>
          </div>

          {loadingSimilaires ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {similaires.map((p) => (
                <Card
                  key={p.idProduit}
                  className="group cursor-pointer overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2 border-2 hover:border-primary/30"
                  onClick={() => navigate(`/produit/${p.idProduit}`)}
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    <img
                      src={`https://picsum.photos/seed/${p.idProduit}/400/400`}
                      alt={p.nom}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-bold text-lg line-clamp-2 mb-2">{p.nom}</h3>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">
                        {p.prixUnitaire.toFixed(2)} €
                      </span>
                      {p.qteStock > 0 && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(p.idProduit);
                          }}
                        >
                          <ShoppingCart className="h-5 w-5" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDetail;