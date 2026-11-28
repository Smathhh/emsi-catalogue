import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function Parametre() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Paramètres</Text>
      <View style={styles.carte}>
        <Text style={styles.info}>Nom : {user?.nom}</Text>
        <Text style={styles.info}>Login : {user?.login}</Text>
      </View>

      <Pressable style={styles.boutonDeconnexion} onPress={logout}>
        <Text style={styles.texteBouton}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F3F6FA" },
  titre: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#172B4D" },
  carte: { backgroundColor: "white", padding: 20, borderRadius: 10, marginBottom: 20, gap: 10 },
  info: { fontSize: 16, color: "#333" },
  boutonDeconnexion: { backgroundColor: "#DC2626", padding: 15, borderRadius: 8, alignItems: "center" },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 }
});
