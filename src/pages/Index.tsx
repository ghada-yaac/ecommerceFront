// src/pages/Index.tsx → VERSION ULTIME + FILTRE PAR PRIX + CATÉGORIE
import { useState, useEffect, useMemo } from 'react';
import { Filter, ChevronDown } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { catalogApi } from '@/services/api';
import { Produit, Categorie } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Index = () => {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [produitsRes, categoriesRes] = await Promise.all([
        catalogApi.getProduits(),
        catalogApi.getCategories(),
      ]);
      setProduits(produitsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProductsByCategory = async (categoryId: string) => {
    if (categoryId === 'all') {
      loadData();
      return;
    }
    try {
      setLoading(true);
      const response = await catalogApi.getProduitsByCategorie(parseInt(categoryId));
      setProduits(response.data || []);
    } catch (error) {
      console.error('Erreur lors du filtrage:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    loadProductsByCategory(value);
  };

  // Filtrage côté frontend (prix)
  const filteredProduits = useMemo(() => {
    let filtered = [...produits];

    if (priceRange !== 'all') {
      switch (priceRange) {
        case '0-50':
          filtered = filtered.filter(p => p.prixUnitaire <= 50);
          break;
        case '50-100':
          filtered = filtered.filter(p => p.prixUnitaire > 50 && p.prixUnitaire <= 100);
          break;
        case '100-200':
          filtered = filtered.filter(p => p.prixUnitaire > 100 && p.prixUnitaire <= 200);
          break;
        case '200+':
          filtered = filtered.filter(p => p.prixUnitaire > 200);
          break;
      }
    }

    return filtered;
  }, [produits, priceRange]);

  const priceRanges = [
    { value: 'all', label: 'Tous les prix' },
    { value: '0-50', label: 'Moins de 50 €' },
    { value: '50-100', label: '50 € - 100 €' },
    { value: '100-200', label: '100 € - 200 €' },
    { value: '200+', label: 'Plus de 200 €' },
  ];

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="mb-12 rounded-3xl bg-gradient-to-r from-primary to-primary/80 p-10 md:p-16 text-primary-foreground shadow-2xl">
        <div className="max-w-3xl">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            Bienvenue sur ShopModerne
          </h1>
          <p className="text-xl md:text-2xl opacity-95 mb-8">
            Découvrez notre sélection exclusive de produits premium
          </p>
          <Button size="lg" variant="secondary" className="text-lg px-10 py-7 font-bold">
            Voir les nouveautés
          </Button>
        </div>
      </section>

      {/* Filtres */}
      <div className="mb-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 bg-card p-6 rounded-2xl shadow-lg border">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Nos Produits</h2>
          <p className="text-muted-foreground mt-2 text-lg">
            {filteredProduits.length} produit{filteredProduits.length > 1 ? 's' : ''} trouvé{filteredProduits.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
          {/* Filtre Catégorie */}
          <div className="flex items-center gap-3">
            <Filter className="h-6 w-6 text-primary" />
            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-full sm:w-64 text-lg py-6">
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-base">Toutes les catégories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.idCategorie} value={cat.idCategorie.toString()} className="text-base">
                    {cat.designant}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filtre Prix */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full sm:w-64 text-lg py-6 justify-between font-medium">
                {priceRanges.find(r => r.value === priceRange)?.label || 'Prix'}
                <ChevronDown className="h-5 w-5 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {priceRanges.map((range) => (
                <DropdownMenuItem
                  key={range.value}
                  onClick={() => setPriceRange(range.value)}
                  className={`text-base ${priceRange === range.value ? 'bg-primary/10 font-bold' : ''}`}
                >
                  {range.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Reset */}
          {(selectedCategory !== 'all' || priceRange !== ' All') && (
            <Button
              variant="ghost"
              onClick={() => {
                setSelectedCategory('all');
                setPriceRange('all');
                loadData();
              }}
              className="text-lg"
            >
              Réinitialiser
            </Button>
          )}
        </div>
      </div>

      {/* Grille Produits */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-square w-full rounded-3xl" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-8 w-1/3" />
            </div>
          ))}
        </div>
      ) : filteredProduits.length === 0 ? (
        <div className="text-center py-24">
          <div className="bg-muted/50 rounded-full w-32 h-32 mx-auto mb-8 flex items-center justify-center">
            <Filter className="h-16 w-16 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold mb-4">Aucun produit trouvé</h3>
          <p className="text-muted-foreground text-lg mb-8">
            Essayez de modifier vos filtres
          </p>
          <Button size="lg" onClick={() => { setSelectedCategory('all'); setPriceRange('all'); loadData(); }}>
            Voir tous les produits
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProduits.map((produit) => (
            <ProductCard key={produit.idProduit} produit={produit} />
          ))}
        </div>
      )}
    </main>
  );
};

export default Index;