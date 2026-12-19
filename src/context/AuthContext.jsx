import { createContext, useContext, useState } from "react";
import { verifierLogin } from "../data/users";
import {
  getUtilisateursAvecVisage,
  inscrireUtilisateur,
  mettreAJourVisageUtilisateur,
  verifierUtilisateurDB,
} from "../Db/database";
import { usePanier } from "../store/panierStore";
import { comparerModeleVisage, SEUIL_FACE_ID } from "../utilitaires/faceIdCamera";

// 1. Créer le contexte (une "boîte" partagée par toute l'application)
const AuthContext = createContext(null);

// 2. Le Provider : il garde l'utilisateur connecté et le donne à tous les écrans
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = personne n'est connecté

  // Se connecter : renvoie true si login/mot de passe corrects, sinon false
  async function login(identifiant, motDePasse) {
    let trouve = null;
    try {
      trouve = await verifierUtilisateurDB(identifiant, motDePasse);
    } catch {
      trouve = null;
    }
    if (!trouve) {
      trouve = verifierLogin(identifiant, motDePasse);
    }
    if (trouve === null) {
      return false;
    }
    // On garde l'utilisateur SANS son mot de passe
    setUser({
      id: trouve.id,
      nom: trouve.nom,
      login: trouve.login,
      role: trouve.role,
      facePhoto: trouve.facePhoto ?? null,
      faceSignature: trouve.faceSignature ?? null,
    });
    return true;
  }

  // Inscrire un nouvel utilisateur avec son visage (Face ID caméra)
  async function inscrire({ nom, login: identifiant, password, facePhoto, faceSignature }) {
    const nouveau = await inscrireUtilisateur({
      nom,
      login: identifiant,
      password,
      facePhoto,
      faceSignature,
    });
    setUser(nouveau);
    return nouveau;
  }

  // Connexion par reconnaissance faciale (caméra frontale)
  async function loginParVisage(liveSample) {
    const utilisateurs = await getUtilisateursAvecVisage();
    if (utilisateurs.length === 0) {
      return {
        ok: false,
        score: 0,
        raison: "Aucun visage entraîné. Créez un compte ou mettez à jour votre Face ID.",
      };
    }

    let meilleur = null;
    let meilleurScore = 0;
    for (const u of utilisateurs) {
      const score = comparerModeleVisage(liveSample, u.faceSignature);
      if (score > meilleurScore) {
        meilleurScore = score;
        meilleur = u;
      }
    }

    if (meilleur && meilleurScore >= SEUIL_FACE_ID) {
      setUser({
        id: meilleur.id,
        nom: meilleur.nom,
        login: meilleur.login,
        role: meilleur.role,
        facePhoto: meilleur.facePhoto ?? null,
        faceSignature: meilleur.faceSignature ?? null,
      });
      return { ok: true, user: meilleur, score: meilleurScore };
    }

    return {
      ok: false,
      score: meilleurScore,
      raison: `Visage non reconnu (${Math.round(meilleurScore * 100)}%).`,
    };
  }

  // Enregistrer ou mettre à jour le visage de l'utilisateur connecté
  async function enregistrerMonVisage(facePhoto, faceSignature) {
    if (!user?.login) return;
    await mettreAJourVisageUtilisateur(user.login, facePhoto, faceSignature);
    setUser((prev) =>
      prev ? { ...prev, facePhoto, faceSignature } : prev
    );
  }

  // Se déconnecter
  function logout() {
    usePanier.getState().vider();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        inscrire,
        loginParVisage,
        enregistrerMonVisage,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// 3. Un petit raccourci pour lire le contexte dans n'importe quel écran
export function useAuth() {
  return useContext(AuthContext);
}
