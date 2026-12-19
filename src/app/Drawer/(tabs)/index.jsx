import { router } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { articles } from "@/data/Article";
import { usePanier } from "../../../store/panierStore";


function BoutonAjouter({ item }) {
  const ajouter = usePanier((state) => state.ajouter);
  const quantite = usePanier(
    (s) => s.articles.find((a) => a.id === item.id)?.quantite ?? 0
  );

  return (
    <Pressable
      style={styles.boutonAjouter}
      onPress={() => ajouter(item)}
    >
      <Text style={styles.texteBouton}>
        {quantite > 0 ? `Déjà dans le panier (${quantite})` : "Ajouter au panier"}
      </Text>
    </Pressable>
  );
}

export default function Accueil() {

  return (
    <View style={styles.container}>

      <Text style={styles.titre}>
        Catalogue EMSI
      </Text>

      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View style={styles.enteteActions}>
            <Pressable
              style={styles.boutonAjouter}
              onPress={() => router.push("/scanner")}
            >
              <Text style={styles.texteBouton}>Scanner un QR code</Text>
            </Pressable>
            <Pressable
              style={[styles.boutonAjouter, styles.boutonQR]}
              onPress={() => router.push("/etiquettes")}
            >
              <Text style={styles.texteBouton}>QR codes produits</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Pressable
              onPress={() => router.push({
                pathname: "/details", params: { code: item.code }
              })}>
              <Text style={{ fontWeight: "bold" }}>{item.nom}</Text>
              <Text>{item.famille} — {item.gamme}</Text>
              <Text style={styles.prix}>{item.prixHT} DH</Text>
            </Pressable>
            <BoutonAjouter item={item} />
          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F3F6FA",
    padding: 15
  },

  titre: {
    fontSize: 25,
    fontWeight: "bold",
    marginBottom: 20
  },

  carte: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 12,
    borderRadius: 10
  },

  nom: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8
  },

  enteteActions: { marginBottom: 12, gap: 4 },
  prix: { fontSize: 16, fontWeight: "bold", color: "#1D4ED8", marginTop: 4 },
  boutonAjouter: { backgroundColor: "#1D4ED8", padding: 10, borderRadius: 8, alignItems: "center", marginTop: 8 },
  boutonQR: { backgroundColor: "#172B4D" },
  texteBouton: { color: "white", fontWeight: "bold" },

});
