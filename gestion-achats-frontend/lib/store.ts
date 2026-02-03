import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Achat } from "./types";

interface AchatStore {
  achats: Achat[];
  addAchat: (achat: Omit<Achat, "id">) => void;
  removeAchat: (id: string) => void;
  getHistorique: () => Achat[];
  getTopProduit: () => { nom_produit: string | null; count: number };
  getBilan: () => number;
}

export const useAchatStore = create<AchatStore>()(
  persist(
    (set, get) => ({
      achats: [],
      
      addAchat: (achat) => {
        const newAchat: Achat = {
          ...achat,
          id: crypto.randomUUID(),
        };
        set((state) => ({ achats: [...state.achats, newAchat] }));
      },
      
      removeAchat: (id) => {
        set((state) => ({
          achats: state.achats.filter((a) => a.id !== id),
        }));
      },
      
      getHistorique: () => {
        return [...get().achats].sort(
          (a, b) => new Date(b.date_achat).getTime() - new Date(a.date_achat).getTime()
        );
      },
      
      getTopProduit: () => {
        const achats = get().achats;
        if (achats.length === 0) return { nom_produit: null, count: 0 };
        
        const counts: Record<string, number> = {};
        for (const achat of achats) {
          const name = achat.nom_produit.toLowerCase().trim();
          counts[name] = (counts[name] || 0) + 1;
        }
        
        let maxCount = 0;
        let topProduit = "";
        for (const [produit, count] of Object.entries(counts)) {
          if (count > maxCount) {
            maxCount = count;
            topProduit = produit;
          }
        }
        
        // Return with original casing
        const original = achats.find(
          (a) => a.nom_produit.toLowerCase().trim() === topProduit
        );
        
        return {
          nom_produit: original?.nom_produit || topProduit,
          count: maxCount,
        };
      },
      
      getBilan: () => {
        return get().achats.reduce((sum, a) => sum + a.prix, 0);
      },
    }),
    {
      name: "achats-storage",
    }
  )
);
