import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { getCommandes, supprimerCommande } from "../Db/database";
import { ouvrirDansLaCarte } from "../utilitaires/position";

export default function CommandesSauvegardees() {
  const [commandes, setCommandes] = useState([]);

  const chargerCommandes = useCallback(async () => {
    try {
      const liste = await getCommandes();
      setCommandes(liste);
    } catch (err) {
      console.error("Erreur lors du chargement des commandes :", err);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      chargerCommandes();
    }, [chargerCommandes])
  );

  async function handleSupprimer(id) {
    try {
      await supprimerCommande(id);
      await chargerCommandes();
    } catch (err) {
      console.error("Erreur lors de la suppression de la commande :", err);
    }
  }

  if (commandes.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre}>Aucune commande sauvegardée</Text>
        <Text style={styles.date}>
          Enregistrez une commande depuis l&apos;écran Mes commandes.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={commandes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.titre}>
              Commande #{item.id} — {new Date(item.date).toLocaleString("fr-FR")}
            </Text>

            {Array.isArray(item.contenu) &&
              item.contenu.map((a, index) => (
                <Text key={`${item.id}-${a.id ?? index}`}>
                  • {a.nom} × {a.quantite} = {(a.prix ?? 0) * (a.quantite ?? 1)} DH
                </Text>
              ))}

            <Text style={styles.total}>Total : {item.total} DH</Text>

            <Text>
              X (longitude) : {item.longitude ?? "non disponible"} | Y (latitude) :{" "}
              {item.latitude ?? "non disponible"}
              {item.ville ? ` (${item.ville})` : ""}
            </Text>

            <View style={styles.actions}>
              {item.latitude != null && item.longitude != null && (
                <Pressable
                  style={styles.boutonCarte}
                  onPress={() => ouvrirDansLaCarte(item.latitude, item.longitude)}
                >
                  <Text style={styles.texteCarte}>Voir sur la carte</Text>
                </Pressable>
              )}

              <Pressable
                style={styles.boutonSupprimer}
                onPress={() => handleSupprimer(item.id)}
              >
                <Text style={styles.texteSupprimer}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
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
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  boutonCarte: {
    backgroundColor: "#DBEAFE",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  texteCarte: { color: "#1D4ED8", fontWeight: "bold" },
  boutonSupprimer: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  texteSupprimer: { color: "#DC2626", fontWeight: "bold" },
});
