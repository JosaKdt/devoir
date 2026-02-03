export interface Achat {
  id: string;
  nom_produit: string;
  prix: number;
  date_achat: string;
}

export interface TopProduit {
  nom_produit: string | null;
  count: number;
}

export interface Bilan {
  total: number;
}
