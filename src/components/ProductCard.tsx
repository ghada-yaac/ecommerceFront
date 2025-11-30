// src/components/ProductCard.tsx → VERSION FINALE & MAGNIFIQUE
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Produit } from '@/types';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';

interface ProductCardProps {
  produit: Produit;
}

export const ProductCard = ({ produit }: ProductCardProps) => {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      // Optionnel : rediriger vers login si tu veux
      return;
    }

    try {
      await addToCart(produit.idProduit); // ← idProduit !
      // toast.success('Ajouté au panier !'); // si tu veux un toast
    } catch (err) {
      // toast.error('Erreur ajout panier');
      console.error(err);
    }
  };

  const inStock = produit.qteStock > 0;

  return (
    <Link to={`/produit/${produit.idProduit}`}>
      <Card className="group h-full overflow-hidden transition-all hover:shadow-xl border-2 hover:border-primary/20">
        <div className="relative aspect-square overflow-hidden bg-secondary">
          {/* Image aléatoire Picsum (toujours belle et différente) */}
          <img
            src={`https://picsum.photos/seed/${produit.idProduit}/400/400`}
            alt={produit.nom}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />

          {/* Badges stock */}
          {!inStock && (
            <Badge variant="destructive" className="absolute top-3 right-3 text-sm font-semibold">
              Rupture de stock
            </Badge>
          )}
          {inStock && produit.qteStock <= 5 && (
            <Badge variant="secondary" className="absolute top-3 right-3 bg-orange-500 text-white text-sm font-semibold">
              Plus que {produit.qteStock} en stock !
            </Badge>
          )}
        </div>

        <CardContent className="p-4">
          {/* Catégorie */}
          {produit.categorie && (
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {produit.categorie.designant}
            </span>
          )}

          {/* Nom produit */}
          <h3 className="mt-2 text-lg font-bold text-foreground line-clamp-2 leading-tight">
            {produit.nom}
          </h3>

          {/* Description courte */}
          {produit.description && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {produit.description}
            </p>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between p-4 pt-0">
          {/* Prix */}
          <div>
            <span className="text-3xl font-bold text-primary">
              {produit.prixUnitaire.toFixed(2)}
            </span>
            <span className="text-sm text-muted-foreground ml-1">€</span>
          </div>

          {/* Bouton panier */}
          {user && inStock && (
            <Button
              size="icon"
              onClick={handleAddToCart}
              className="rounded-full bg-primary hover:bg-primary/90 shadow-lg transition-all hover:scale-110 hover:shadow-xl"
            >
              <ShoppingCart className="h-5 w-5" />
            </Button>
          )}

          {/* Si pas connecté */}
          {!user && inStock && (
            <Button size="icon" variant="outline" className="rounded-full" disabled>
              <ShoppingCart className="h-5 w-5" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
};