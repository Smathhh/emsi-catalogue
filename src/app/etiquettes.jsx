import { FlatList, StyleSheet, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { articles } from "../data/Article";

export default function Etiquettes() {
  return (
    <View style={styles.container}>
      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <QRCode
              value={`EMSI-PRODUIT:${item.id}`}
              size={180}
              quietZone={12}
              backgroundColor="white"
              color="black"
            />
            <Text style={styles.nom}>{item.nom}</Text>
            <Text style={styles.code}>
              EMSI-PRODUIT:{item.id} ({item.code})
            </Text>
            <Text style={styles.prix}>{item.prixHT} DH</Text>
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
    padding: 15,
  },
  carte: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 14,
    gap: 6,
  },
  nom: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#172B4D",
    textAlign: "center",
  },
  code: {
    fontSize: 13,
    color: "#475569",
  },
  prix: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1D4ED8",
  },
});
