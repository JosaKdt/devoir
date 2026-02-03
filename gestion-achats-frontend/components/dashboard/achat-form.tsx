"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Package, DollarSign, Calendar, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function AchatForm() {
  const [userId, setUserId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nom_produit: "",
    prix: "",
    date_achat: new Date().toISOString().split("T")[0],
  });
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    async function fetchDefaultUser() {
      try {
        const res = await fetch(`${API_URL}/default-user`);
        const data = await res.json();
        setUserId(data.id);
        console.log("✅ userId récupéré :", data.id);
      } catch (error) {
        console.error("❌ Impossible de récupérer le userId :", error);
      }
    }
    fetchDefaultUser();
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.nom_produit.trim()) newErrors.nom_produit = "Le nom du produit est requis";
    
    const prix = parseFloat(formData.prix);
    if (!formData.prix || isNaN(prix) || prix <= 0) newErrors.prix = "Le prix doit être un nombre positif";
    
    if (!formData.date_achat) newErrors.date_achat = "La date est requise";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (!userId) {
      alert("Utilisateur non chargé. Réessayez dans quelques secondes.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/ajout-achat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,  // ✅ ajouté
          nom_produit: formData.nom_produit.trim(),
          prix: parseFloat(formData.prix),
          date_achat: formData.date_achat
        }),
      });

      if (!res.ok) throw new Error("Erreur lors de l'ajout de l'achat");

      setFormData({
        nom_produit: "",
        prix: "",
        date_achat: new Date().toISOString().split("T")[0],
      });
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error(error);
      alert("Impossible d'ajouter l'achat. Vérifiez le backend !");
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-5 border-b border-border flex items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-2.5">
          <PlusCircle className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">Nouvel Achat</h2>
          <p className="text-sm text-muted-foreground">Enregistrez une nouvelle dépense</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {success && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-success/10 border border-success/20">
            <CheckCircle2 className="h-5 w-5 text-success" />
            <p className="text-sm font-medium text-success">Achat enregistré avec succès !</p>
          </div>
        )}

        {/* Nom produit */}
        <div className="space-y-2">
          <Label htmlFor="nom_produit" className="text-sm font-medium text-card-foreground">Nom du produit</Label>
          <div className="relative">
            <Package className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="nom_produit"
              type="text"
              placeholder="Ex: Riz, Lait, Pain..."
              value={formData.nom_produit}
              onChange={(e) => setFormData({ ...formData, nom_produit: e.target.value })}
              className={cn("pl-10 bg-secondary border-border focus:border-primary focus:ring-primary/20", errors.nom_produit && "border-destructive focus:border-destructive")}
            />
          </div>
          {errors.nom_produit && <p className="text-xs text-destructive">{errors.nom_produit}</p>}
        </div>

        {/* Prix */}
        <div className="space-y-2">
          <Label htmlFor="prix" className="text-sm font-medium text-card-foreground">Prix (FCFA)</Label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="prix"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={formData.prix}
              onChange={(e) => setFormData({ ...formData, prix: e.target.value })}
              className={cn("pl-10 bg-secondary border-border focus:border-primary focus:ring-primary/20", errors.prix && "border-destructive focus:border-destructive")}
            />
          </div>
          {errors.prix && <p className="text-xs text-destructive">{errors.prix}</p>}
        </div>

        {/* Date */}
        <div className="space-y-2">
          <Label htmlFor="date_achat" className="text-sm font-medium text-card-foreground">Date de l'achat</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="date_achat"
              type="date"
              value={formData.date_achat}
              onChange={(e) => setFormData({ ...formData, date_achat: e.target.value })}
              className={cn("pl-10 bg-secondary border-border focus:border-primary focus:ring-primary/20", errors.date_achat && "border-destructive focus:border-destructive")}
            />
          </div>
          {errors.date_achat && <p className="text-xs text-destructive">{errors.date_achat}</p>}
        </div>

        <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
          <PlusCircle className="h-4 w-4 mr-2" />
          Ajouter l'achat
        </Button>
      </form>
    </div>
  );
}