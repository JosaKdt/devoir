"use client";

import { useEffect, useState } from "react";
import { TrendingUp, Trophy, Award, Medal, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Achat {
  id: string;
  nom_produit: string;
  prix: number;
  date_achat: string;
}

interface ProductRanking {
  nom_produit: string;
  count: number;
  totalSpent: number;
}

export function TopProduit() {
  const [ranking, setRanking] = useState<ProductRanking[]>([]);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    fetchRanking();
  }, []);

  const fetchRanking = async () => {
    try {
      setLoading(true);
      // ✅ Utilisez l'endpoint /achats au lieu de /top-produit
      const res = await fetch(`${API_URL}/top-produit`);
      if (!res.ok) throw new Error("Erreur lors de la récupération des achats");
      
      const data = await res.json();
      console.log("📊 Data reçue:", data); // Debug
      
      // ✅ Vérifiez que data est bien un tableau
      const achats: Achat[] = Array.isArray(data) ? data : [];
      
      if (achats.length === 0) {
        setRanking([]);
        return;
      }
      
      // Calculer le classement
      const counts: Record<string, { count: number; totalSpent: number }> = {};
      
      for (const achat of achats) {
        const name = achat.nom_produit.toLowerCase().trim();
        if (!counts[name]) {
          counts[name] = { count: 0, totalSpent: 0 };
        }
        counts[name].count += 1;
        counts[name].totalSpent += achat.prix;
      }

      // Obtenir le nom original avec la casse correcte
      const productRanking = Object.entries(counts)
        .map(([key, data]) => {
          const original = achats.find(
            (a) => a.nom_produit.toLowerCase().trim() === key
          );
          return {
            nom_produit: original?.nom_produit || key,
            ...data,
          };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setRanking(productRanking);
    } catch (error) {
      console.error("❌ Erreur fetch ranking:", error);
      setRanking([]);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 1:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 2:
        return <Award className="h-5 w-5 text-amber-700" />;
      default:
        return <Star className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getRankBg = (index: number) => {
    switch (index) {
      case 0:
        return "bg-yellow-500/10 border-yellow-500/20";
      case 1:
        return "bg-gray-400/10 border-gray-400/20";
      case 2:
        return "bg-amber-700/10 border-amber-700/20";
      default:
        return "bg-secondary border-border";
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(price);
  };

  const topProduit = ranking.length > 0 ? ranking[0] : null;

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-6 py-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-warning/10 p-2.5">
              <TrendingUp className="h-5 w-5 text-warning" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-card-foreground">Top Produits</h2>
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
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-warning/10 p-2.5">
            <TrendingUp className="h-5 w-5 text-warning" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">Top Produits</h2>
            <p className="text-sm text-muted-foreground">Classement par nombre d'achats</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {ranking.length === 0 ? (
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Trophy className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-card-foreground mb-1">Aucune donnée</h3>
            <p className="text-sm text-muted-foreground">
              Ajoutez des achats pour voir le classement
            </p>
          </div>
        ) : (
          <>
            {/* Top Product Highlight */}
            {topProduit && (
              <div className="mb-6 p-6 rounded-xl bg-gradient-to-br from-yellow-500/10 via-yellow-500/5 to-transparent border border-yellow-500/20">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-yellow-500/20 flex items-center justify-center">
                    <Trophy className="h-8 w-8 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-yellow-500 uppercase tracking-wider mb-1">
                      Produit #1
                    </p>
                    <h3 className="text-2xl font-bold text-card-foreground">
                      {topProduit.nom_produit}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Acheté <span className="font-semibold text-yellow-500">{topProduit.count}</span> fois
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Ranking List */}
            <div className="space-y-3">
              {ranking.map((item, index) => (
                <div
                  key={item.nom_produit}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-lg border transition-all duration-200 hover:scale-[1.02]",
                    getRankBg(index)
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    {getRankIcon(index)}
                    <span className="font-medium text-card-foreground">{item.nom_produit}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-card-foreground">{item.count} achat{item.count > 1 ? "s" : ""}</p>
                    <p className="text-xs text-muted-foreground">{formatPrice(item.totalSpent)} FCFA</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}