import { create } from "zustand";
import { vibrerCourte, vibrerDouble } from "../utilitaires/vibreur";

// Un article du panier : { id, nom, prix, quantite }
export const usePanier = create((set) => ({
  // 1. L'état : le panier commence vide
  articles: [],

  // 2. Les actions : les seules façons de modifier le panier

  // Ajouter un produit (ou +1 s'il est déjà dans le panier)
  ajouter: (produit) => {
    vibrerCourte();
    set((state) => {
      const existe = state.articles.find((a) => a.id === produit.id);
      if (existe) {
        if (existe.quantite >= 10) {
          return state;
        }
        return {
          articles: state.articles.map((a) =>
            a.id === produit.id ? { ...a, quantite: a.quantite + 1 } : a
          ),
        };
      }
      return {
        articles: [
          ...state.articles,
          { id: produit.id, nom: produit.nom, prix: produit.prix ?? produit.prixHT, quantite: 1 },
        ],
      };
    });
  },

  // Enlever 1 (l'article disparaît quand sa quantité arrive à 0)
  diminuer: (id) => {
    vibrerCourte();
    set((state) => ({
      articles: state.articles
        .map((a) => (a.id === id ? { ...a, quantite: a.quantite - 1 } : a))
        .filter((a) => a.quantite > 0),
    }));
  },

  // Supprimer complètement un article
  retirer: (id) => {
    vibrerCourte();
    set((state) => ({
      articles: state.articles.filter((a) => a.id !== id),
    }));
  },

  // Vider tout le panier
  vider: () => {
    vibrerDouble();
    set({ articles: [] });
  },
}));
