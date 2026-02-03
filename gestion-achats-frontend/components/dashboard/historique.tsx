"use client";

import { useAchatStore } from "@/lib/store";
import { History, Trash2, Package, Calendar, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function Historique() {
  const achats = useAchatStore((state) => state.getHistorique());
  const removeAchat = useAchatStore((state) => state.removeAchat);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      removeAchat(id);
      setDeletingId(null);
    }, 300);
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
