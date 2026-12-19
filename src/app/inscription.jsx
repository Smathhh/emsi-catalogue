import { useState } from "react";
import { router } from "expo-router";
import {
  Image,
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

export default function Inscription() {
  const { inscrire } = useAuth();
  const [nom, setNom] = useState("");
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [facePhoto, setFacePhoto] = useState(null);
  const [faceSignature, setFaceSignature] = useState(null);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function handleCapture({ facePhoto: photo, faceSignature: signature }) {
    setFacePhoto(photo);
    setFaceSignature(signature);
    setErreur("");
  }

  async function handleInscrire() {
    if (envoi) return;
    if (!nom.trim() || !identifiant.trim() || !motDePasse) {
      setErreur("Veuillez remplir tous les champs.");
      vibrerDouble();
      return;
    }
    if (!faceSignature) {
      setErreur("Veuillez d'abord capturer votre visage avec la caméra.");
      vibrerDouble();
      return;
    }

    setEnvoi(true);
    setErreur("");
    try {
      await inscrire({
        nom,
        login: identifiant,
        password: motDePasse,
        facePhoto,
        faceSignature,
      });
      vibrerCourte();
    } catch (err) {
      vibrerDouble();
      setErreur(err?.message ?? "Erreur lors de l'inscription.");
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenu}
    >
      <Text style={styles.titre}>Créer un compte</Text>
      <Text style={styles.sousTitre}>Inscription avec Face ID (caméra)</Text>

      <TextInput
        style={styles.input}
        placeholder="Nom complet"
        value={nom}
        onChangeText={setNom}
      />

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

      <View style={styles.sectionFace}>
        <Text style={styles.sectionTitre}>Face ID (caméra frontale)</Text>
        {faceSignature && facePhoto ? (
          <View style={styles.captureValidee}>
            <Image source={{ uri: facePhoto }} style={styles.photo} />
            <Text style={styles.succes}>Visage entraîné (3 captures) ✓</Text>
            <Pressable
              style={styles.boutonReprendre}
              onPress={() => {
                setFacePhoto(null);
                setFaceSignature(null);
              }}
            >
              <Text style={styles.texteReprendre}>Réentraîner le visage</Text>
            </Pressable>
          </View>
        ) : (
          <CameraFaceId
            mode="entrainement"
            autoDemarrer={true}
            titre="Entraînement Face ID (3 captures)"
            boutonLabel="Relancer l'entraînement"
            onCapture={handleCapture}
          />
        )}
      </View>

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <Pressable
        style={[styles.bouton, envoi && styles.boutonDesactive]}
        onPress={handleInscrire}
        disabled={envoi}
      >
        <Text style={styles.texteBouton}>
          {envoi ? "Inscription..." : "S'inscrire avec Face ID"}
        </Text>
      </Pressable>

      <Pressable style={styles.lien} onPress={() => router.back()}>
        <Text style={styles.texteLien}>Déjà un compte ? Se connecter</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA" },
  contenu: { padding: 20, paddingBottom: 40 },
  titre: { fontSize: 26, fontWeight: "bold", color: "#172B4D", textAlign: "center" },
  sousTitre: { fontSize: 16, color: "#475569", textAlign: "center", marginBottom: 20 },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  sectionFace: { marginVertical: 10, gap: 8 },
  sectionTitre: { fontSize: 16, fontWeight: "bold", color: "#172B4D" },
  captureValidee: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    gap: 10,
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#16A34A",
  },
  succes: { color: "#16A34A", fontWeight: "bold", fontSize: 16 },
  boutonReprendre: {
    backgroundColor: "#E2E8F0",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  texteReprendre: { color: "#172B4D", fontWeight: "bold" },
  erreur: { color: "#DC2626", marginVertical: 10, textAlign: "center" },
  bouton: {
    backgroundColor: "#16A34A",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  boutonDesactive: { opacity: 0.6 },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
  lien: { marginTop: 14, alignItems: "center" },
  texteLien: { color: "#1D4ED8", fontWeight: "bold", fontSize: 15 },
});
