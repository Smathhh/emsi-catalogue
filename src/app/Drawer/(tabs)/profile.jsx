import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSelector } from "react-redux";
import { useAuth } from "../../../context/AuthContext";

export default function Profil() {
  const { user, logout } = useAuth(); // l'utilisateur connecté vient du contexte
  const nbCommandes = useSelector((state) =>
    state.commandes.liste.filter((c) => c.login === user?.login).length
  );

  const [nom, setNom] = useState(user?.nom ?? "");
  const [email, setEmail] = useState((user?.login ?? "") + "@emsi.ma");
  const [message, setMessage] = useState("");

  function enregistrer() {
    setMessage("Profil mis à jour !");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>Mon Profil</Text>
      <Text style={styles.label}>Connecté en tant que : {user?.login}</Text>
      <Text style={styles.label}>Commandes passées : {nbCommandes}</Text>

      <Text style={styles.label}>Nom</Text>
      <TextInput
        style={styles.input}
        value={nom}
        onChangeText={setNom}
        placeholder="Votre nom"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Votre email"
        autoCapitalize="none"
      />

      {message !== "" && <Text style={styles.message}>{message}</Text>}

      <Pressable style={styles.bouton} onPress={enregistrer}>
        <Text style={styles.texteBouton}>Enregistrer</Text>
      </Pressable>

      <Pressable style={[styles.bouton, styles.boutonDeconnexion]} onPress={logout}>
        <Text style={styles.texteBouton}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA", padding: 20 },
  titre: { fontSize: 24, fontWeight: "bold", marginBottom: 15, color: "#172B4D" },
  label: { fontSize: 16, color: "#475569", marginBottom: 8 },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: "#DDD", borderRadius: 8, padding: 12, marginBottom: 15 },
  message: { color: "#16A34A", marginBottom: 12, textAlign: "center", fontWeight: "bold" },
  bouton: { backgroundColor: "#1D4ED8", padding: 15, borderRadius: 8, alignItems: "center" },
  boutonDeconnexion: { backgroundColor: "#DC2626", marginTop: 12 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 }
});
