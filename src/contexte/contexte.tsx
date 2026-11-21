import { createContext, useContext, useState } from "react";
import { verifierLogin } from "../app/data/User";

// 1. Créer le contexte (une "boîte" partagée par toute l'application)
const AuthContext = createContext<any>(null);

// 2. Le Provider : il garde l'utilisateur connecté et le donne à tous les écrans
export function AuthProvider({ children }: { children: any }) {
  const [user, setUser] = useState<any>(null); // null = personne n'est connecté

  // Se connecter : renvoie true si login/mot de passe corrects, sinon false
  function login(identifiant: string, motDePasse: string) {
    const trouve = verifierLogin(identifiant, motDePasse);
    if (trouve === null) {
      return false;
    }
    // On garde l'utilisateur SANS son mot de passe
    setUser({ id: trouve.id, nom: trouve.nom, login: trouve.login });
    return true;
  }

  // Se déconnecter
  function logout() {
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
