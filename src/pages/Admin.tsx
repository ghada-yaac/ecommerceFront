// src/pages/Admin.tsx → Version 100% CORRIGÉE & FONCTIONNELLE
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Package, ShoppingBag, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi, catalogApi } from '@/services/api';
import { Produit, Commande, Categorie } from '@/types';
import { toast } from 'sonner';

const Admin = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [produits, setProduits] = useState<Produit[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [stats, setStats] = useState({ totalProduits: 0, totalCommandes: 0, chiffreAffaires: 0 });
  const [editingProduct, setEditingProduct] = useState<Produit | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (!user || !isAdmin) {
      navigate('/');
      return;
    }
    loadData();
  }, [user, isAdmin, navigate]);

  const loadData = async () => {
    try {
      const [produitsRes, commandesRes, statsRes, categoriesRes] = await Promise.all([
        adminApi.getProduits(),
        adminApi.getCommandes(),
        adminApi.getStats(),
        catalogApi.getCategories(),
      ]);
      setProduits(produitsRes.data || []);
      setCommandes(commandesRes.data || []);
      setStats(statsRes.data || { totalProduits: 0, totalCommandes: 0, chiffreAffaires: 0 });
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Erreur admin:', error);
      toast.error('Erreur chargement admin');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      idProduit: editingProduct?.idProduit,
      nom: formData.get('nom') as string,
      description: (formData.get('description') as string) || undefined,
      prixUnitaire: parseFloat(formData.get('prixUnitaire') as string),
      qteStock: parseFloat(formData.get('qteStock') as string),
      categorieId: formData.get('categorieId')
        ? parseInt(formData.get('categorieId') as string)
        : undefined,
    };

    try {
      await adminApi.saveProduit(data);
      toast.success(editingProduct ? 'Produit modifié' : 'Produit ajouté');
      setDialogOpen(false);
      setEditingProduct(null);
      loadData();
    } catch (error) {
      toast.error('Erreur sauvegarde produit');
    }
  };

  const handleDeleteProduct = async (idProduit: number) => {
    if (!confirm('Supprimer ce produit ?')) return;
    try {
      await adminApi.deleteProduit(idProduit);
      toast.success('Produit supprimé');
      loadData();
    } catch (error) {
      toast.error('Erreur suppression');
    }
  };

  if (!user || !isAdmin) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Administration</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Produits</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProduits}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commandes</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCommandes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chiffre d'Affaires</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.chiffreAffaires.toFixed(2)} €</div>
          </CardContent>
        </Card>
      </div>

      {/* Gestion Produits */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Gestion des Produits</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => setEditingProduct(null)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nouveau Produit
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSaveProduct} className="space-y-4">
                  <div>
                    <Label htmlFor="nom">Nom *</Label>
                    <Input id="nom" name="nom" defaultValue={editingProduct?.nom} required />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" defaultValue={editingProduct?.description} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="prixUnitaire">Prix (€) *</Label>
                      <Input
                        id="prixUnitaire"
                        name="prixUnitaire"
                        type="number"
                        step="0.01"
                        defaultValue={editingProduct?.prixUnitaire}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="qteStock">Stock *</Label>
                      <Input
                        id="qteStock"
                        name="qteStock"
                        type="number"
                        defaultValue={editingProduct?.qteStock}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="categorieId">Catégorie</Label>
                    <Select
                      name="categorieId"
                      defaultValue={editingProduct?.categorie?.idCategorie?.toString()}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choisir une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.idCategorie} value={cat.idCategorie.toString()}>
                            {cat.designant}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Annuler
                    </Button>
                    <Button type="submit">Enregistrer</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Prix</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {produits.map((produit) => (
                <TableRow key={produit.idProduit}>
                  <TableCell className="font-medium">{produit.nom}</TableCell>
                  <TableCell>{produit.categorie?.designant || '-'}</TableCell>
                  <TableCell>{produit.prixUnitaire.toFixed(2)} €</TableCell>
                  <TableCell>
                    <Badge variant={produit.qteStock > 0 ? 'default' : 'destructive'}>
                      {produit.qteStock}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingProduct(produit);
                        setDialogOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteProduct(produit.idProduit)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Commandes Récentes */}
      <Card>
        <CardHeader>
          <CardTitle>Commandes Récentes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Montant</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commandes.slice(0, 10).map((cmd) => (
                <TableRow key={cmd.idCommande}>
                  <TableCell>#{cmd.idCommande}</TableCell>
                  <TableCell>
                    {cmd.user ? `${cmd.user.prenom} ${cmd.user.nom}` : 'Client inconnu'}
                  </TableCell>
                  <TableCell>
                    {new Date(cmd.dateCommande).toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell>
                    <Badge>{cmd.statut}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {cmd.total.toFixed(2)} €
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Admin;