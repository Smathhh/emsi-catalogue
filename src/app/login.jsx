import { useState } from "react";
import { router } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import CameraFaceId from "../components/CameraFaceId";
import { useAuth } from "../context/AuthContext";
import { vibrerCourte, vibrerDouble } from "../utilitaires/vibreur";

export default function Login() {
  const { login, loginParVisage } = useAuth(); // on récupère les fonctions du contexte

  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [afficherFaceId, setAfficherFaceId] = useState(false);

  async function seConnecter() {
    setErreur("");
    const ok = await login(identifiant, motDePasse);
    if (!ok) {
      vibrerDouble();
      setErreur("Login ou mot de passe incorrect");
    } else {
      vibrerCourte();
    }
    // Si ok : rien à faire ! Le Stack.Protected affiche automatiquement l'app.
  }

  async function handleFaceLogin({ sample }) {
    setErreur("");
    const res = await loginParVisage(sample);
    if (res.ok) {
      vibrerCourte();
    } else {
      vibrerDouble();
      setErreur(res.raison);
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
    >
      <Text style={styles.titre}>Catalogue EMSI</Text>
      <Text style={styles.sousTitre}>Connexion</Text>

      <TextInput
        style={styles.input}
        placeholder="Login"
        value={identifiant}
        onChangeText={setIdentifiant}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={motDePasse}
        onChangeText={setMotDePasse}
        secureTextEntry
      />

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <Pressable style={styles.bouton} onPress={seConnecter}>
        <Text style={styles.texteBouton}>Se connecter</Text>
      </Pressable>

      <Pressable
        style={[styles.bouton, styles.boutonFace]}
        onPress={() => {
          setErreur("");
          setAfficherFaceId((prev) => !prev);
        }}
      >
        <Text style={styles.texteBouton}>
          {afficherFaceId
            ? "Masquer Face ID (caméra)"
            : "Se connecter avec Face ID (caméra)"}
        </Text>
      </Pressable>

      {afficherFaceId && (
        <View style={styles.cameraWrapper}>
          <CameraFaceId
            mode="verification"
            autoDemarrer={true}
            titre="Connexion par Face ID"
            boutonLabel="Scanner à nouveau"
            onCapture={handleFaceLogin}
            onAnnuler={() => setAfficherFaceId(false)}
          />
        </View>
      )}

      <Pressable
        style={[styles.bouton, styles.boutonInscription]}
        onPress={() => router.push("/inscription")}
      >
        <Text style={styles.texteBouton}>S&apos;inscrire avec Face ID</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: "#F3F6FA" },
  container: { flexGrow: 1, justifyContent: "center", padding: 25 },
  titre: { fontSize: 28, fontWeight: "bold", color: "#172B4D", textAlign: "center" },
  sousTitre: { fontSize: 18, color: "#475569", textAlign: "center", marginBottom: 30 },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: "#DDD", borderRadius: 8, padding: 12, marginBottom: 15 },
  erreur: { color: "#DC2626", marginBottom: 15, textAlign: "center" },
  bouton: { backgroundColor: "#1D4ED8", padding: 15, borderRadius: 8, alignItems: "center", marginBottom: 10 },
  boutonFace: { backgroundColor: "#172B4D" },
  boutonInscription: { backgroundColor: "#16A34A" },
  cameraWrapper: { marginVertical: 10 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});
