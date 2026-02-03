"use client";

import { useAchatStore } from "@/lib/store";
import { StatsCard } from "./stats-card";
import { AchatForm } from "./achat-form";
import { Historique } from "./historique";
import { Wallet, ShoppingCart, TrendingUp, Package } from "lucide-react";

export function Overview() {
  const achats = useAchatStore((state) => state.achats);
  const bilan = useAchatStore((state) => state.getBilan());
  const topProduit = useAchatStore((state) => state.getTopProduit());

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fr-FR").format(Math.round(price));
  };

  // Unique products count
  const uniqueProducts = new Set(achats.map((a) => a.nom_produit.toLowerCase().trim())).size;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Dépenses"
          value={`${formatPrice(bilan)} FCFA`}
          subtitle={`Sur ${achats.length} achat${achats.length !== 1 ? "s" : ""}`}
          icon={Wallet}
          accentColor="primary"
        />
        <StatsCard
          title="Nombre d'Achats"
          value={achats.length}
          subtitle="Transactions enregistrées"
          icon={ShoppingCart}
          accentColor="chart-3"
        />
        <StatsCard
          title="Top Produit"
          value={topProduit.nom_produit || "-"}
          subtitle={topProduit.count > 0 ? `${topProduit.count} achat${topProduit.count > 1 ? "s" : ""}` : "Aucun achat"}
          icon={TrendingUp}
          accentColor="warning"
        />
        <StatsCard
          title="Produits Uniques"
          value={uniqueProducts}
          subtitle="Produits différents"
          icon={Package}
          accentColor="success"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <AchatForm />
        </div>
        <div className="lg:col-span-2">
          <Historique />
        </div>
      </div>
    </div>
  );
}
