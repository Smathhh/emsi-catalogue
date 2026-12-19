import { router } from "expo-router";
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../context/AuthContext";
import { sauvegarderCommande } from "../../Db/database";
import { lirePosition, ouvrirDansLaCarte } from "../../utilitaires/position";
import {
  supprimerCommande,
  viderCommandes,
  viderHistorique,
} from "../../redux/commandesSlice";

function afficherAlerte(titre, message, onOk) {
  if (Platform.OS === "web") {
    window.alert(`${titre}\n\n${message}`);
    if (onOk) onOk();
    return;
  }

  Alert.alert(
    titre,
    message,
    onOk ? [{ text: "OK", onPress: onOk }] : [{ text: "OK" }]
  );
}

export default function Commandes() {
  const toutes = useSelector((state) => state.commandes.liste); // lire Redux
  const dispatch = useDispatch(); // écrire dans Redux
  const { user } = useAuth();

  // On garde seulement les commandes de l'utilisateur connecté
  const mesCommandes = toutes.filter((c) => c.login === user?.login);

  // Contenu complet de la commande (tous les articles)
  const articlesCommande = mesCommandes.flatMap((c) =>
    Array.isArray(c.articles) ? c.articles : [c]
  );

  // Calcul du total (prix × quantité de chaque article)
  const total = articlesCommande.reduce(
    (somme, a) => somme + (a.prix ?? 0) * (a.quantite ?? 1),
    0
  );

  async function enregistrerCommande() {
    if (articlesCommande.length === 0) {
      afficherAlerte(
        "Commande vide",
        "Votre commande est vide. Ajoutez des articles avant d'enregistrer."
      );
      return;
    }

    try {
      const position =
        mesCommandes.find((c) => c.latitude != null) ?? (await lirePosition());
      await sauvegarderCommande(articlesCommande, total, position);
      dispatch(viderCommandes(user?.login));

      afficherAlerte(
        "Commande enregistrée",
        `Votre commande de ${total} DH a été enregistrée avec succès.`,
        () => router.push("/commandes-sauvegardees")
      );
    } catch (err) {
      console.error("Erreur lors de l'enregistrement de la commande :", err);
      afficherAlerte(
        "Erreur",
        "Impossible d'enregistrer la commande dans SQLite."
      );
    }
  }

  return (
    <View style={styles.container}>
      {mesCommandes.length === 0 ? (
        <View style={styles.vide}>
          <Text style={styles.titre}>Aucune commande pour le moment</Text>
          <Text style={styles.date}>
            Passez une commande depuis l&apos;onglet Panier.
          </Text>
        </View>
      ) : (
        <>
          <FlatList
            data={mesCommandes}
            keyExtractor={(c) => String(c.id)}
            renderItem={({ item }) => (
              <View style={styles.carte}>
                <Text style={styles.titre}>Commande du {item.date}</Text>

                {item.articles.map((a) => (
                  <Text key={a.id}>
                    • {a.nom} x {a.quantite} = {a.prix * a.quantite} DH
                  </Text>
                ))}

                <Text style={styles.total}>Total : {item.total} DH</Text>

                <Text>
                  X (longitude) : {item.longitude ?? "non disponible"} | Y (latitude) :{" "}
                  {item.latitude ?? "non disponible"}
                  {item.ville ? ` (${item.ville})` : ""}
                </Text>

                {item.latitude != null && item.longitude != null && (
                  <Pressable
                    style={styles.boutonCarte}
                    onPress={() => ouvrirDansLaCarte(item.latitude, item.longitude)}
                  >
                    <Text style={styles.texteCarte}>Voir sur la carte</Text>
                  </Pressable>
                )}

                <Pressable onPress={() => dispatch(supprimerCommande(item.id))}>
                  <Text style={styles.supprimer}>Supprimer cette commande</Text>
                </Pressable>
              </View>
            )}
          />

          <Text style={styles.totalGeneral}>Total général : {total} DH</Text>
        </>
      )}

      <Pressable
        style={[styles.bouton, styles.boutonEnregistrer]}
        onPress={enregistrerCommande}
      >
        <Text style={styles.texteBouton}>Enregistrer la commande</Text>
      </Pressable>

      {mesCommandes.length > 0 && (
        <Pressable
          style={[styles.bouton, styles.boutonVider]}
          onPress={() => dispatch(viderHistorique(user?.login))}
        >
          <Text style={styles.texteBouton}>Vider mon historique</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F3F6FA" },
  vide: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25 },
  carte: { backgroundColor: "white", padding: 15, borderRadius: 8, marginBottom: 12, gap: 4 },
  titre: { fontSize: 16, fontWeight: "bold", color: "#172B4D", marginBottom: 4 },
  date: { color: "#475569", marginTop: 6, textAlign: "center" },
  total: { fontWeight: "bold", color: "#1D4ED8", marginTop: 6 },
  totalGeneral: { fontSize: 18, fontWeight: "bold", textAlign: "right", color: "#172B4D", marginVertical: 10 },
  boutonCarte: {
    marginTop: 8,
    backgroundColor: "#DBEAFE",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  texteCarte: { color: "#1D4ED8", fontWeight: "bold" },
  supprimer: { color: "#DC2626", marginTop: 8 },
  bouton: { padding: 15, borderRadius: 8, alignItems: "center", marginTop: 8 },
  boutonEnregistrer: { backgroundColor: "#16A34A" },
  boutonVider: { backgroundColor: "#DC2626" },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});
