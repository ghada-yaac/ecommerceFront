import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, CreditCard, Lock, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { Label } from '@radix-ui/react-label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const checkoutSchema = z.object({
  adresse: z.string().min(10, 'L\'adresse doit faire au moins 10 caractères'),
  telephone: z.string().min(8, 'Numéro de téléphone invalide'),
  modePaiement: z.enum(['stripe', 'livraison']),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const CheckoutForm = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { panier, refreshCart } = useCart();
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [modePaiement, setModePaiement] = useState<'stripe' | 'livraison'>('stripe');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      adresse: user?.adresse || '',
      telephone: user?.telephone || '',
      modePaiement: 'stripe',
    },
  });

  const onSubmit = async (data: CheckoutFormData) => {
    if (!user || !panier || panier.items.length === 0) {
      toast.error('Erreur de configuration');
      return;
    }

    setLoading(true);
    setCardError(null);

    try {
      // Option 1 : Paiement à la livraison
      if (modePaiement === 'livraison') {
        const res = await fetch('http://localhost:8081/api/commandes/sans-paiement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            adresse: data.adresse,
            telephone: data.telephone,
          }),
        });

        if (!res.ok) throw new Error('Erreur serveur');

        const result = await res.json();
        toast.success(result.message || 'Commande enregistrée !');
        await refreshCart();
        navigate('/mes-commandes');
        return;
      }

      // Option 2 : Paiement en ligne avec Stripe
      if (!stripe || !elements) {
        toast.error('Stripe n\'est pas chargé');
        return;
      }

      const cardElement = elements.getElement(CardElement);
      if (!cardElement) return;

      // 1. Créer le PaymentIntent
      const resIntent = await fetch('http://localhost:8081/api/paiement/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          montant: Math.round(panier.total * 100),
          userId: user.id,
        }),
      });

      if (!resIntent.ok) throw new Error('Erreur serveur');

      const { clientSecret } = await resIntent.json();

      // 2. Confirmer le paiement
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: `${user.prenom} ${user.nom}`,
            email: user.email,
            phone: data.telephone,
            address: { line1: data.adresse },
          },
        },
      });

      if (result.error) {
        setCardError(result.error.message!);
        toast.error(result.error.message!);
        return;
      }

      // 3. Créer la commande avec statut PAYEE
      const resCommande = await fetch('http://localhost:8081/api/commandes/avec-paiement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          adresse: data.adresse,
          telephone: data.telephone,
          paymentIntentId: result.paymentIntent.id,
        }),
      });

      if (!resCommande.ok) throw new Error('Erreur lors de la création de la commande');

      const resultCommande = await resCommande.json();
      toast.success(resultCommande.message || 'Paiement accepté !');
      await refreshCart();
      navigate('/mes-commandes');
    } catch (err) {
      toast.error('Erreur lors du paiement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="text-center py-20">Connectez-vous pour payer</div>;
  if (!panier?.items.length) return <div className="text-center py-20">Panier vide</div>;

  return (
    <div className="container mx-auto px-4 py-10 max-w-7xl">
      <h1 className="text-5xl font-bold text-center mb-12">Finaliser la commande</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Livraison */}
          <Card>
            <CardHeader><CardTitle>Informations de livraison</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Prénom</Label><Input value={user.prenom} disabled /></div>
                <div><Label>Nom</Label><Input value={user.nom} disabled /></div>
              </div>
              <div><Label>Email</Label><Input value={user.email} disabled /></div>
              <div>
                <Label>Adresse complète *</Label>
                <Input {...register('adresse')} placeholder="123 Rue Example, Tunis" />
                {errors.adresse && <p className="text-sm text-red-600 mt-1">{errors.adresse.message}</p>}
              </div>
              <div>
                <Label>Téléphone *</Label>
                <Input {...register('telephone')} placeholder="+216 XX XXX XXX" />
                {errors.telephone && <p className="text-sm text-red-600 mt-1">{errors.telephone.message}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Mode de paiement */}
          <Card>
            <CardHeader><CardTitle>Mode de paiement</CardTitle></CardHeader>
            <CardContent>
              <RadioGroup value={modePaiement} onValueChange={(val) => setModePaiement(val as 'stripe' | 'livraison')}>
                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer">
                  <RadioGroupItem value="stripe" id="stripe" />
                  <Label htmlFor="stripe" className="flex items-center gap-3 cursor-pointer flex-1">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="font-semibold">Payer en ligne (Stripe)</p>
                      <p className="text-sm text-muted-foreground">Paiement sécurisé par carte bancaire</p>
                    </div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50 cursor-pointer mt-4">
                  <RadioGroupItem value="livraison" id="livraison" />
                  <Label htmlFor="livraison" className="flex items-center gap-3 cursor-pointer flex-1">
                    <Truck className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-semibold">Paiement à la livraison</p>
                      <p className="text-sm text-muted-foreground">Payez en espèces lors de la réception</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Carte Stripe (seulement si paiement en ligne) */}
          {modePaiement === 'stripe' && (
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-xl">
                  <Lock className="h-7 w-7 text-green-600" />
                  Carte bancaire
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-5 border-2 border-gray-300 rounded-xl bg-white">
                  <CardElement
                    options={{
                      style: {
                        base: {
                          fontSize: '18px',
                          color: '#1e293b',
                          '::placeholder': { color: '#94a3b8' },
                        },
                      },
                    }}
                    onChange={(e) => setCardError(e.error?.message || null)}
                  />
                </div>
                {cardError && <p className="text-red-600 text-sm mt-3 font-medium">{cardError}</p>}
                <p className="text-xs text-muted-foreground/70 mt-4 flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Paiement 100 % sécurisé • SSL • 3D Secure • PCI-DSS
                </p>
              </CardContent>
            </Card>
          )}

          {/* Bouton */}
          <Button
            type="submit"
            size="lg"
            className="w-full text-xl py-8 font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-xl"
            disabled={loading || (modePaiement === 'stripe' && !stripe)}
          >
            {loading ? (
              <>
                <Loader2 className="mr-3 h-7 w-7 animate-spin" />
                Traitement...
              </>
            ) : modePaiement === 'livraison' ? (
              <>
                <Truck className="mr-3 h-7 w-7" />
                Confirmer la commande
              </>
            ) : (
              <>
                <CreditCard className="mr-3 h-7 w-7" />
                Payer {panier.total.toFixed(2)} €
              </>
            )}
          </Button>
        </div>

        {/* Récapitulatif */}
        <div>
          <Card className="sticky top-24 shadow-2xl">
            <CardHeader className="bg-primary text-primary-foreground">
              <CardTitle className="text-2xl">Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {panier.items.map((item) => (
                <div key={item.id} className="flex justify-between text-lg">
                  <span>{item.produit.nom} × {item.quantite}</span>
                  <span className="font-semibold">
                    {(item.produit.prixUnitaire * item.quantite).toFixed(2)} €
                  </span>
                </div>
              ))}
              <Separator className="my-6" />
              <div className="text-2xl font-bold flex justify-between">
                <span>Total</span>
                <span className="text-primary">{panier.total.toFixed(2)} €</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
};

const Checkout = () => {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
};

export default Checkout;