import { StyleSheet, Text, View } from "react-native";

export default function Apropos() {
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>À propos</Text>
      <Text style={styles.texte}>
        Application commerciale EMSI Catalogue — Gestion des articles et des clients avec authentification React Context.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F3F6FA",
  },
  titre: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
  },
  texte: {
    fontSize: 16,
    color: "#444",
    lineHeight: 24,
  },
});
