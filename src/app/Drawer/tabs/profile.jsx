import { Button, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../../contexte/contexte";

export default function Profile() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Profil Utilisateur</Text>

      {user ? (
        <View style={styles.carte}>
          <Text style={styles.label}>
            ID : <Text style={styles.valeur}>{user.id}</Text>
          </Text>
          <Text style={styles.label}>
            Nom : <Text style={styles.valeur}>{user.nom}</Text>
          </Text>
          <Text style={styles.label}>
            Identifiant : <Text style={styles.valeur}>{user.login}</Text>
          </Text>

          <View style={styles.boutonContainer}>
            <Button title="Se déconnecter" color="#DC2626" onPress={logout} />
          </View>
        </View>
      ) : (
        <Text>Aucun utilisateur connecté.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F6FA",
    padding: 20,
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
    gap: 10,
  },
  label: {
    fontSize: 16,
    color: "#666",
  },
  valeur: {
    fontWeight: "bold",
    color: "#172B4D",
  },
  boutonContainer: {
    marginTop: 15,
  },
});
