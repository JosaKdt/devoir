"use client";
import React, { useEffect, useState, useMemo } from "react";
import { StatsCard } from "./stats-card";
import { Historique } from "./historique";
import { Wallet, ShoppingCart, TrendingUp, Package } from "lucide-react";

type Achat = {
  id: string;
  nom_produit: string;
  prix: number;
  date_achat: string;
};

export function Overview() {
  const [achats, setAchats] = useState<Achat[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Récupérer le userId par défaut puis charger les achats
  useEffect(() => {
    async function loadData() {
      try {
        // 1. Récupérer le userId
        const userRes = await fetch(`${API_URL}/default-user`);
        const userData = await userRes.json();
        setUserId(userData.id);

        // 2. Charger les achats avec ce userId
        const achatsRes = await fetch(`${API_URL}/historique?userId=${userData.id}`);
        const achatsData = await achatsRes.json();
        setAchats(achatsData);
      } catch (err) {
        console.error("Impossible de charger les données", err);
      }
    }
    loadData();
  }, [API_URL]);

  const bilan = useMemo(() => achats.reduce((sum, a) => sum + a.prix, 0), [achats]);

  const topProduit = useMemo(() => {
    if (achats.length === 0) return { nom_produit: "-", count: 0 };
    const counts: Record<string, number> = {};
    achats.forEach((a) => {
      const key = a.nom_produit.toLowerCase().trim();
      counts[key] = (counts[key] || 0) + 1;
    });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return { nom_produit: top[0], count: top[1] };
  }, [achats]);

  const formatPrice = (price: number) => new Intl.NumberFormat("fr-FR").format(Math.round(price));

  const uniqueProducts = useMemo(() => new Set(achats.map((a) => a.nom_produit.toLowerCase().trim())).size, [achats]);

  return (
    <div className="space-y-6">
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
    </div>
  );
}