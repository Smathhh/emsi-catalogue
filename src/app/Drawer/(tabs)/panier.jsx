import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import * as Speech from "expo-speech";
import NoteVocale from "../../../components/NoteVocale";
import { ajouterCommande } from "../../../redux/commandesSlice";
import { usePanier } from "../../../store/panierStore";
import { useAuth } from "../../../context/AuthContext";
import { lirePosition } from "../../../utilitaires/position";
import { useSecousse } from "../../../utilitaires/secousse";
import { vibrerCourte } from "../../../utilitaires/vibreur";

export default function Panier() {
  // Chaque sélecteur lit UNE seule chose du store
  const articles = usePanier((state) => state.articles);
  const ajouter = usePanier((state) => state.ajouter);
  const diminuer = usePanier((state) => state.diminuer);
  const retirer = usePanier((state) => state.retirer);
  const vider = usePanier((state) => state.vider);

  const { user } = useAuth(); // l'utilisateur vient toujours du contexte
  const dispatch = useDispatch();
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [demandeVider, setDemandeVider] = useState(false);
  const demander = useCallback(() => setDemandeVider(true), []);
  useSecousse(demander);

  // Le total est calculé, pas stocké
  let total = 0;
  for (const a of articles) {
    total = total + a.prix * a.quantite;
  }

  async function commander() {
    if (envoi) return;
    setEnvoi(true);
    try {
      // Atelier 1 : position (peut être null si refusée)
      const position = await lirePosition();

      // 1. Préparer la commande (id et date calculés ICI, pas dans le reducer)
      const commande = {
        id: Date.now(),
        date: new Date().toLocaleString("fr-FR"),
        login: user?.login,
        articles: articles.map((a) => ({ ...a })), // une copie des articles
        total: total,
        ...position,
      };

      // 2. Envoyer l'action au store Redux
      dispatch(ajouterCommande(commande));

      // Vibration native à la validation de la commande
      vibrerCourte();

      // Atelier 4 : annonce vocale
      Speech.speak(
        "Commande numéro " +
          String(commande.id).slice(-4) +
          " enregistrée. Total : " +
          commande.total +
          " dirhams.",
        { language: "fr-FR" }
      );

      // 3. Comme avant : message + panier vidé (Zustand)
      setMessage(
        "Commande validée pour " +
          user?.nom +
          " : " +
          total +
          " DH" +
          (position?.ville ? " à " + position.ville : "")
      );
      vider();
    } catch (e) {
      setMessage(e?.message ?? "Erreur lors de la commande");
    } finally {
      setEnvoi(false);
    }
  }

  if (articles.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Votre panier est vide</Text>
        {message !== "" && <Text style={styles.succes}>{message}</Text>}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {demandeVider && (
        <View style={styles.bandeau}>
          <Text style={styles.texteBandeau}>
            Vous avez secoué le téléphone. Vider le panier ?
          </Text>
          <View style={styles.boutonsBandeau}>
            <Pressable
              onPress={() => {
                vider();
                setDemandeVider(false);
              }}
            >
              <Text style={styles.oui}>Oui, vider</Text>
            </Pressable>
            <Pressable onPress={() => setDemandeVider(false)}>
              <Text style={styles.non}>Non</Text>
            </Pressable>
          </View>
        </View>
      )}

      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.ligne}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nom}>{item.nom}</Text>
              <Text>
                {item.prix} DH x {item.quantite} = {item.prix * item.quantite} DH
              </Text>
            </View>

            <Pressable style={styles.petitBouton} onPress={() => diminuer(item.id)}>
              <Text style={styles.texteBouton}>-</Text>
            </Pressable>
            <Text style={styles.quantite}>{item.quantite}</Text>
            <Pressable style={styles.petitBouton} onPress={() => ajouter(item)}>
              <Text style={styles.texteBouton}>+</Text>
            </Pressable>
            <Pressable onPress={() => retirer(item.id)}>
              <Text style={styles.supprimer}>Supprimer</Text>
            </Pressable>
          </View>
        )}
      />

      <NoteVocale />

      {message !== "" && <Text style={styles.info}>{message}</Text>}

      <Text style={styles.total}>Total : {total} DH</Text>

      <Pressable
        style={[styles.bouton, envoi && styles.boutonDesactive]}
        onPress={commander}
        disabled={envoi}
      >
        <Text style={styles.texteBouton}>Commander</Text>
      </Pressable>
      <Pressable style={[styles.bouton, styles.boutonVider]} onPress={vider}>
        <Text style={styles.texteBouton}>Vider le panier</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25 },
  titre: { fontSize: 20, fontWeight: "bold", color: "#172B4D" },
  succes: { color: "#16A34A", marginTop: 15, textAlign: "center" },
  ligne: { flexDirection: "row", alignItems: "center", backgroundColor: "white", padding: 12, borderRadius: 8, marginBottom: 10, gap: 8 },
  nom: { fontWeight: "bold", fontSize: 16, color: "#172B4D" },
  petitBouton: { backgroundColor: "#1D4ED8", width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  quantite: { fontSize: 16, fontWeight: "bold", minWidth: 20, textAlign: "center" },
  supprimer: { color: "#DC2626", marginLeft: 6 },
  total: { fontSize: 20, fontWeight: "bold", textAlign: "right", marginVertical: 15, color: "#172B4D" },
  bouton: { backgroundColor: "#1D4ED8", padding: 15, borderRadius: 8, alignItems: "center" },
  boutonDesactive: { opacity: 0.6 },
  boutonVider: { backgroundColor: "#DC2626", marginTop: 10 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
  bandeau: {
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 8,
  },
  texteBandeau: { color: "#92400E", fontWeight: "bold" },
  boutonsBandeau: { flexDirection: "row", gap: 20 },
  oui: { color: "#DC2626", fontWeight: "bold" },
  non: { color: "#172B4D", fontWeight: "bold" },
  info: { color: "#DC2626", textAlign: "center", marginBottom: 6 },
});
