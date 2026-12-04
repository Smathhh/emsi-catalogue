import { createContext, useContext, useState } from "react";
import { verifierLogin } from "../data/users";
import { usePanier } from "../store/panierStore";

// 1. Créer le contexte (une "boîte" partagée par toute l'application)
const AuthContext = createContext(null);

// 2. Le Provider : il garde l'utilisateur connecté et le donne à tous les écrans
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = personne n'est connecté

  // Se connecter : renvoie true si login/mot de passe corrects, sinon false
  function login(identifiant, motDePasse) {
    const trouve = verifierLogin(identifiant, motDePasse);
    if (trouve === null) {
      return false;
    }
    // On garde l'utilisateur SANS son mot de passe
    setUser({ id: trouve.id, nom: trouve.nom, login: trouve.login, role: trouve.role });
    return true;
  }

  // Se déconnecter
  function logout() {
    usePanier.getState().vider();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Un petit raccourci pour lire le contexte dans n'importe quel écran
export function useAuth() {
  return useContext(AuthContext);
}
