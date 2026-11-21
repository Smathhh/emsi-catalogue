import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../contexte/contexte";

export default function Login() {
  const { login } = useAuth();
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");

  function handleLogin() {
    setErreur("");
    const ok = login(identifiant, motDePasse);
    if (!ok) {
      setErreur("Identifiant ou mot de passe incorrect.");
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.carte}>
        <Text style={styles.titre}>Connexion EMSI</Text>

        <Text style={styles.label}>Identifiant</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: admin ou emsi"
          value={identifiant}
          onChangeText={setIdentifiant}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.input}
          placeholder="Votre mot de passe"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
        />

        {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

        <Button title="Se connecter" onPress={handleLogin} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F3F6FA",
  },
  carte: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 12,
  },
  titre: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#172B4D",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#F8FAFC",
  },
  erreur: {
    color: "#DC2626",
    marginBottom: 16,
    textAlign: "center",
    fontWeight: "600",
  },
});
