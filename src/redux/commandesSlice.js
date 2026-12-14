import { createSlice } from "@reduxjs/toolkit";

const commandesSlice = createSlice({
  // 1. Le nom : il sert de préfixe aux actions ("commandes/ajouterCommande")
  name: "commandes",

  // 2. L'état de départ : aucune commande
  initialState: {
    liste: [],
  },

  // 3. Les reducers : les règles qui modifient l'état
  reducers: {
    // Enregistrer une nouvelle commande (la plus récente en premier)
    ajouterCommande: (state, action) => {
      state.liste.unshift(action.payload);
    },

    // Supprimer une commande grâce à son id
    supprimerCommande: (state, action) => {
      state.liste = state.liste.filter((c) => c.id !== action.payload);
    },

    // Supprimer toutes les commandes d'un utilisateur (payload = son login)
    viderHistorique: (state, action) => {
      state.liste = state.liste.filter((c) => c.login !== action.payload);
    },

    // Vider les commandes Redux (tout, ou celles d'un utilisateur si un login est fourni)
    viderCommandes: (state, action) => {
      state.liste = action.payload
        ? state.liste.filter((c) => c.login !== action.payload)
        : [];
    },
  },
});

// 4. Les actions, fabriquées automatiquement par createSlice
export const {
  ajouterCommande,
  supprimerCommande,
  viderHistorique,
  viderCommandes,
} = commandesSlice.actions;

// 5. Le reducer, qui sera branché dans le store
export default commandesSlice.reducer;
