import { StyleSheet, Text, View } from "react-native";

export default function Privacy() {
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Confidentialité</Text>
      <Text style={styles.texte}>
        Vos données personnelles et vos identifiants sont protégés au sein de l&apos;application EMSI Catalogue.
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
