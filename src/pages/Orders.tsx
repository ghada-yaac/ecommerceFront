// src/pages/Orders.tsx → VERSION FINALE & SANS AUCUN CRASH
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { commandeApi } from '@/services/api';
import { Commande } from '@/types';
import { toast } from 'sonner';

const Orders = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadCommandes();
  }, [user]);

  const loadCommandes = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const response = await commandeApi.getMesCommandes(user.id);
      // Protection : si data est undefined ou null → tableau vide
      setCommandes(response.data || []);
    } catch (error) {
      console.error('Erreur chargement commandes:', error);
      toast.error('Impossible de charger vos commandes');
      setCommandes([]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-4">Connectez-vous pour voir vos commandes</h2>
        <Button onClick={() => navigate('/auth')}>Se connecter</Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Mes Commandes</h1>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-8 w-48 mb-4" />
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (commandes.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="mx-auto h-20 w-20 text-muted-foreground mb-6" />
        <h2 className="text-3xl font-bold mb-4">Aucune commande</h2>
        <p className="text-muted-foreground mb-8">
          Vous n'avez pas encore passé de commande
        </p>
        <Button size="lg" onClick={() => navigate('/')}>
          Commencer mes achats
        </Button>
      </div>
    );
  }

  const getStatutBadge = (statut: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      PAYEE: 'default',
      EN_ATTENTE: 'secondary',
      VALIDEE: 'default',
      EXPEDIEE: 'default',
      LIVREE: 'default',
      ANNULEE: 'destructive',
    };
    return (
      <Badge variant={variants[statut] || 'secondary'}>
        {statut.replace(/_/g, ' ')}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-4xl font-bold mb-10">Mes Commandes</h1>

      <div className="space-y-8">
        {commandes.map((commande) => (
          <Card key={commande.idCommande} className="overflow-hidden border-2 hover:border-primary/20 transition-all">
            <CardHeader className="bg-muted/50">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div className="flex items-center gap-6">
                  <div className="text-lg font-bold">
                    Commande #{commande.idCommande}
                  </div>
                  {getStatutBadge(commande.statut)}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  {new Date(commande.dateCommande).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6">
              <div className="space-y-6">
                {/* Articles */}
                <div>
                  <h3 className="font-semibold mb-3 text-lg">Articles commandés</h3>
                  <div className="space-y-3">
                    {/* Protection ultime : si lignesCommande est undefined → [] */}
                    {(commande.lignesCommande || []).map((ligne) => (
                      <div
                        key={ligne.id}
                        className="flex items-center justify-between py-3 border-b last:border-0"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                            <span className="text-2xl font-bold text-muted-foreground">
                              {ligne.produit.nom.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">{ligne.produit.nom}</p>
                            <p className="text-sm text-muted-foreground">
                              {ligne.prixUnitaire.toFixed(2)} € × {ligne.quantite}
                            </p>
                          </div>
                        </div>
                        <span className="font-semibold text-lg">
                          {(ligne.prixUnitaire * ligne.quantite).toFixed(2)} €
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Infos livraison + total */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    {commande.adresse && (
                      <div className="text-sm">
                        <p className="font-medium text-muted-foreground">Livré à :</p>
                        <p className="mt-1">{commande.adresse}</p>
                        {commande.telephone && <p className="text-muted-foreground">{commande.telephone}</p>}
                      </div>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total payé</p>
                    <p className="text-3xl font-bold text-primary">
                      {commande.total.toFixed(2)} €
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Orders;