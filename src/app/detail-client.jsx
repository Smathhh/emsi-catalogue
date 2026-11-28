import { router, useLocalSearchParams } from "expo-router";
import { Button, StyleSheet, Text, View } from "react-native";
import { clients } from "@/data/Client";

export default function DetailClient() {
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const client = clients.find((c) => String(c.id) === String(id));

  if (!client) {
    return (
      <View style={styles.container}>
        <Text style={styles.titre}>Client introuvable</Text>
        <Button title="Retour" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>{client.nom}</Text>
      <View style={styles.carte}>
        <Text style={styles.info}>ID : {client.id}</Text>
        <Text style={styles.info}>Ville : {client.ville}</Text>
        <Text style={styles.info}>Téléphone : {client.telephone}</Text>
      </View>
      <Button title="Retour à la liste" onPress={() => router.back()} />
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
    marginBottom: 20,
  },
  carte: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    gap: 8,
  },
  info: {
    fontSize: 16,
    color: "#333",
  },
});
