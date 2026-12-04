import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { articles } from "@/data/Article";
import { usePanier } from "../../../store/panierStore";


export default function Accueil() {
  const ajouter = usePanier((state) => state.ajouter);

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.titre}>
        Catalogue EMSI
      </Text>

      {articles.map(a => (
        <View key={a.code} style={styles.carte}>
          <Pressable
            onPress={() => router.push({
              pathname: "/details", params: { code: a.code }
            })}>
            <Text style={{ fontWeight: "bold" }}>{a.nom}</Text>
            <Text>{a.famille} — {a.gamme}</Text>
            <Text style={styles.prix}>{a.prixHT} DH</Text>
          </Pressable>
          <Pressable
            style={styles.boutonAjouter}
            onPress={() => ajouter({ id: a.code, nom: a.nom, prix: a.prixHT })}
          >
            <Text style={styles.texteBouton}>Ajouter au panier</Text>
          </Pressable>
        </View>
      ))}


    </ScrollView>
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

  prix: { fontSize: 16, fontWeight: "bold", color: "#1D4ED8", marginTop: 4 },
  boutonAjouter: { backgroundColor: "#1D4ED8", padding: 10, borderRadius: 8, alignItems: "center", marginTop: 8 },
  texteBouton: { color: "white", fontWeight: "bold" },

});
