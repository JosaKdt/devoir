"use client";

import { useAchatStore } from "@/lib/store";
import { Wallet, TrendingUp, TrendingDown, Calendar, PieChart } from "lucide-react";
import { useMemo } from "react";

export function BilanFinancier() {
  const achats = useAchatStore((state) => state.achats);
  const bilan = useAchatStore((state) => state.getBilan());

  const stats = useMemo(() => {
    if (achats.length === 0) {
      return {
        total: 0,
        moyenne: 0,
        max: { nom_produit: "-", prix: 0 },
        min: { nom_produit: "-", prix: 0 },
        thisMonth: 0,
        lastMonth: 0,
        byCategory: [] as { name: string; total: number; percentage: number }[],
      };
    }

    const total = bilan;
    const moyenne = total / achats.length;
    
    const sorted = [...achats].sort((a, b) => b.prix - a.prix);
    const max = sorted[0];
    const min = sorted[sorted.length - 1];

    // This month vs last month
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const thisMonth = achats
      .filter((a) => new Date(a.date_achat) >= thisMonthStart)
      .reduce((sum, a) => sum + a.prix, 0);

    const lastMonth = achats
      .filter((a) => {
        const d = new Date(a.date_achat);
        return d >= lastMonthStart && d <= lastMonthEnd;
      })
      .reduce((sum, a) => sum + a.prix, 0);

    // By category (product)
    const categoryTotals: Record<string, number> = {};
    for (const achat of achats) {
      const name = achat.nom_produit;
      categoryTotals[name] = (categoryTotals[name] || 0) + achat.prix;
    }

    const byCategory = Object.entries(categoryTotals)
      .map(([name, catTotal]) => ({
        name,
        total: catTotal,
        percentage: (catTotal / total) * 100,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return { total, moyenne, max, min, thisMonth, lastMonth, byCategory };
  }, [achats, bilan]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(Math.round(price));
  };

  const percentChange = stats.lastMonth > 0 
    ? ((stats.thisMonth - stats.lastMonth) / stats.lastMonth) * 100 
    : 0;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2.5">
            <Wallet className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">Bilan Financier</h2>
            <p className="text-sm text-muted-foreground">Analyse détaillée de vos dépenses</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Total Banner */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">
          <p className="text-sm font-medium text-muted-foreground mb-2">Total des dépenses</p>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-bold text-card-foreground">
              {formatPrice(stats.total)}
            </span>
            <span className="text-lg text-muted-foreground mb-1">FCFA</span>
          </div>
          {achats.length > 0 && (
            <p className="text-sm text-muted-foreground mt-2">
              Sur {achats.length} achat{achats.length > 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-secondary border border-border">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="h-4 w-4 text-destructive" />
              <span className="text-xs font-medium text-muted-foreground">Achat max</span>
            </div>
            <p className="font-semibold text-card-foreground truncate">{stats.max.nom_produit}</p>
            <p className="text-sm text-muted-foreground">{formatPrice(stats.max.prix)} FCFA</p>
          </div>

          <div className="p-4 rounded-lg bg-secondary border border-border">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="h-4 w-4 text-success" />
              <span className="text-xs font-medium text-muted-foreground">Achat min</span>
            </div>
            <p className="font-semibold text-card-foreground truncate">{stats.min.nom_produit}</p>
            <p className="text-sm text-muted-foreground">{formatPrice(stats.min.prix)} FCFA</p>
          </div>

          <div className="p-4 rounded-lg bg-secondary border border-border">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-chart-3" />
              <span className="text-xs font-medium text-muted-foreground">Ce mois</span>
            </div>
            <p className="font-semibold text-card-foreground">{formatPrice(stats.thisMonth)} FCFA</p>
            {percentChange !== 0 && (
              <p className={`text-xs ${percentChange > 0 ? "text-destructive" : "text-success"}`}>
                {percentChange > 0 ? "+" : ""}{percentChange.toFixed(1)}% vs mois dernier
              </p>
            )}
          </div>

          <div className="p-4 rounded-lg bg-secondary border border-border">
            <div className="flex items-center gap-2 mb-2">
              <PieChart className="h-4 w-4 text-warning" />
              <span className="text-xs font-medium text-muted-foreground">Moyenne</span>
            </div>
            <p className="font-semibold text-card-foreground">{formatPrice(stats.moyenne)} FCFA</p>
            <p className="text-xs text-muted-foreground">par achat</p>
          </div>
        </div>

        {/* Category Breakdown */}
        {stats.byCategory.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-card-foreground mb-4">Répartition par produit</h3>
            <div className="space-y-3">
              {stats.byCategory.map((cat) => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-card-foreground font-medium">{cat.name}</span>
                    <span className="text-muted-foreground">{formatPrice(cat.total)} FCFA</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-500"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
