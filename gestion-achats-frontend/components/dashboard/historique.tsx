"use client";

import { useEffect, useState } from "react";
import { History, Trash2, Package, Calendar, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Achat {
  id: string;
  nom_produit: string;
  prix: number;
  date_achat: string;
  user?: {
    id: string;
    nom: string;
    email: string;
  };
}

export function Historique() {
  const [achats, setAchats] = useState<Achat[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Charger les achats au montage du composant
  useEffect(() => {
    fetchAchats();
  }, []);

  const fetchAchats = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/historique`);
      if (!res.ok) throw new Error("Erreur lors de la récupération des achats");
      const data = await res.json();
      // Trier par date décroissante
      const sorted = data.sort(
        (a: Achat, b: Achat) => 
          new Date(b.date_achat).getTime() - new Date(a.date_achat).getTime()
      );
      setAchats(sorted);
    } catch (error) {
      console.error("❌ Erreur fetch achats:", error);
      setAchats([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet achat ?")) return;

    setDeletingId(id);
    
    try {
      const res = await fetch(`${API_URL}/achats/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Erreur lors de la suppression");

      // Animation puis suppression
      setTimeout(() => {
        setAchats(prev => prev.filter(achat => achat.id !== id));
        setDeletingId(null);
      }, 300);
    } catch (error) {
      console.error("❌ Erreur suppression:", error);
      setDeletingId(null);
      alert("Impossible de supprimer cet achat");
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price);
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-6 py-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-chart-3/10 p-2.5">
              <History className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-card-foreground">Historique des Achats</h2>
              <p className="text-sm text-muted-foreground">Chargement...</p>
            </div>
          </div>
        </div>
        <div className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-5 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-chart-3/10 p-2.5">
              <History className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-card-foreground">Historique des Achats</h2>
              <p className="text-sm text-muted-foreground">
                {achats.length} achat{achats.length !== 1 ? "s" : ""} enregistré{achats.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={fetchAchats}
            className="text-xs"
          >
            Actualiser
          </Button>
        </div>
      </div>
      
      <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
        {achats.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-1">Aucun achat</h3>
            <p className="text-sm text-muted-foreground">
              Commencez par ajouter votre premier achat
            </p>
          </div>
        ) : (
          achats.map((achat) => (
            <div
              key={achat.id}
              className={cn(
                "flex items-center justify-between p-4 hover:bg-secondary/50 transition-all duration-300",
                deletingId === achat.id && "opacity-0 scale-95"
              )}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Package className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-card-foreground">{achat.nom_produit}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(achat.date_achat)}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-card-foreground">
                  {formatPrice(achat.prix)} <span className="text-xs text-muted-foreground">FCFA</span>
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(achat.id)}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  disabled={deletingId === achat.id}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Supprimer</span>
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}