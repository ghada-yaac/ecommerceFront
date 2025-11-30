// src/pages/Cart.tsx → Version CORRIGÉE & FONCTIONNELLE
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { panier, loading, updateQuantity, removeFromCart, clearCart } = useCart();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-4">Panier vide</h2>
        <p className="text-muted-foreground mb-6">
          Connectez-vous pour accéder à votre panier
        </p>
        <Button onClick={() => navigate('/auth')}>Se connecter</Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-lg">Chargement du panier...</p>
      </div>
    );
  }

  if (!panier || panier.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-4">Votre panier est vide</h2>
        <p className="text-muted-foreground mb-6">
          Découvrez nos produits et ajoutez-les à votre panier
        </p>
        <Button onClick={() => navigate('/')}>Continuer mes achats</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Mon Panier</h1>
        <Button variant="destructive" onClick={clearCart}>
          <Trash2 className="mr-2 h-4 w-4" />
          Vider le panier
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {panier.items.map((item) => {
            const produit = item.produit;
            const prixUnitaire = produit.prixUnitaire || 0;
            const sousTotal = prixUnitaire * item.quantite;

            return (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    {/* Image aléatoire Picsum */}
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-secondary">
                      <img
                        src={`https://picsum.photos/seed/${produit.idProduit}/200/200`}
                        alt={produit.nom}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{produit.nom}</h3>
                          {produit.categorie && (
                            <p className="text-sm text-muted-foreground">
                              {produit.categorie.designant}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(produit.idProduit)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>

                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center border border-border rounded-lg">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              updateQuantity(produit.idProduit, item.quantite - 1)
                            }
                            disabled={item.quantite <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center font-semibold">
                            {item.quantite}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              updateQuantity(produit.idProduit, item.quantite + 1)
                            }
                            disabled={item.quantite >= (produit.qteStock || 0)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <span className="text-lg font-bold text-primary">
                          {sousTotal.toFixed(2)} €
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4">Résumé</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Sous-total ({panier.nombreArticles} article{panier.nombreArticles > 1 ? 's' : ''})
                  </span>
                  <span className="font-medium">{panier.total.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Livraison</span>
                  <span className="font-medium text-success">Gratuite</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">{panier.total.toFixed(2)} €</span>
                </div>
              </div>
              <Button
                size="lg"
                className="w-full mt-6"
                onClick={() => navigate('/checkout')}
              >
                Passer la commande
              </Button>
              <Button
                variant="outline"
                className="w-full mt-3"
                onClick={() => navigate('/')}
              >
                Continuer mes achats
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;