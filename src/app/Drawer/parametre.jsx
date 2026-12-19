import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import CameraFaceId from "../../components/CameraFaceId";
import { useAuth } from "../../context/AuthContext";
import {
  comparerModeleVisage,
  estModeleVisageValide,
  SEUIL_FACE_ID,
} from "../../utilitaires/faceIdCamera";
import {
  arreterVibration,
  vibrerAlerte,
  vibrerCourte,
  vibrerDouble,
} from "../../utilitaires/vibreur";

export default function Parametre() {
  const { user, enregistrerMonVisage, logout } = useAuth();
  const aFaceId = estModeleVisageValide(user?.faceSignature);

  const [autorise, setAutorise] = useState(!aFaceId);
  const [erreur, setErreur] = useState("");
  const [modeEnrolement, setModeEnrolement] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setErreur("");
      setModeEnrolement(false);
      setAutorise(!estModeleVisageValide(user?.faceSignature));
    }, [user?.faceSignature])
  );

  async function verifierVisage({ sample }) {
    const score = comparerModeleVisage(sample, user?.faceSignature);
    if (score >= SEUIL_FACE_ID) {
      setErreur("");
      setAutorise(true);
      vibrerCourte();
    } else {
      vibrerDouble();
      setErreur(`Visage non reconnu (${Math.round(score * 100)}%). Réessayez.`);
    }
  }

  async function sauvegarderNouveauVisage({ facePhoto, faceSignature }) {
    await enregistrerMonVisage(facePhoto, faceSignature);
    setModeEnrolement(false);
    setAutorise(true);
    setErreur("");
    vibrerCourte();
  }

  if (aFaceId && !autorise) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.centre}
      >
        <Text style={styles.titreVerrou}>Paramètres verrouillés</Text>
        <CameraFaceId
          mode="verification"
          autoDemarrer={true}
          titre="Déverrouiller les paramètres"
          boutonLabel="Scanner à nouveau"
          onCapture={verifierVisage}
        />
        {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}
        <Pressable style={styles.boutonRetour} onPress={() => router.back()}>
          <Text style={styles.texteRetour}>Retour</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <Text style={styles.titre}>Paramètres</Text>

      <View style={styles.carte}>
        {user?.facePhoto && (
          <Image source={{ uri: user.facePhoto }} style={styles.photo} />
        )}
        <Text style={styles.info}>Nom : {user?.nom}</Text>
        <Text style={styles.info}>Login : {user?.login}</Text>
        <Text style={styles.info}>
          Face ID (caméra) : {aFaceId ? "Activé ✓" : "Non enregistré"}
        </Text>
      </View>

      {modeEnrolement ? (
        <View style={{ marginBottom: 20 }}>
          <CameraFaceId
            mode="entrainement"
            autoDemarrer={true}
            titre="Entraînement Face ID (3 captures)"
            boutonLabel="Relancer l'entraînement"
            onCapture={sauvegarderNouveauVisage}
            onAnnuler={() => setModeEnrolement(false)}
          />
        </View>
      ) : (
        <View style={styles.carte}>
          <Text style={styles.sectionTitre}>Face ID (caméra frontale)</Text>
          <Pressable
            style={styles.boutonPrincipal}
            onPress={() => setModeEnrolement(true)}
          >
            <Text style={styles.texteBouton}>
              {aFaceId
                ? "Mettre à jour mon Face ID"
                : "Enregistrer mon Face ID (caméra)"}
            </Text>
          </Pressable>
        </View>
      )}

      <View style={styles.carte}>
        <Text style={styles.sectionTitre}>Vibreur</Text>
        <Pressable style={styles.boutonVibreur} onPress={vibrerCourte}>
          <Text style={styles.texteBouton}>Vibration courte</Text>
        </Pressable>
        <Pressable style={styles.boutonVibreur} onPress={vibrerDouble}>
          <Text style={styles.texteBouton}>Double vibration</Text>
        </Pressable>
        <Pressable style={styles.boutonVibreur} onPress={vibrerAlerte}>
          <Text style={styles.texteBouton}>Vibration alerte</Text>
        </Pressable>
        <Pressable style={styles.boutonArret} onPress={arreterVibration}>
          <Text style={styles.texteBouton}>Arrêter</Text>
        </Pressable>
      </View>

      {aFaceId && (
        <Pressable
          style={styles.boutonVerrouiller}
          onPress={() => setAutorise(false)}
        >
          <Text style={styles.texteBouton}>Verrouiller les paramètres</Text>
        </Pressable>
      )}

      <Pressable style={styles.boutonDeconnexion} onPress={logout}>
        <Text style={styles.texteBouton}>Se déconnecter</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F3F6FA" },
  centre: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 14,
  },
  titre: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#172B4D" },
  titreVerrou: { fontSize: 24, fontWeight: "bold", color: "#172B4D" },
  sectionTitre: { fontSize: 18, fontWeight: "bold", color: "#172B4D", marginBottom: 4 },
  carte: { backgroundColor: "white", padding: 20, borderRadius: 10, marginBottom: 20, gap: 10 },
  photo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignSelf: "center",
    borderWidth: 3,
    borderColor: "#1D4ED8",
    marginBottom: 6,
  },
  info: { fontSize: 16, color: "#333" },
  erreur: { fontSize: 15, color: "#DC2626", textAlign: "center" },
  boutonPrincipal: {
    backgroundColor: "#16A34A",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonVibreur: {
    backgroundColor: "#1D4ED8",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonArret: {
    backgroundColor: "#475569",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonVerrouiller: {
    backgroundColor: "#172B4D",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  boutonRetour: { paddingVertical: 10, paddingHorizontal: 20 },
  texteRetour: { color: "#475569", fontWeight: "bold", fontSize: 16 },
  boutonDeconnexion: { backgroundColor: "#DC2626", padding: 15, borderRadius: 8, alignItems: "center" },
  texteBouton: { color: "white", fontWeight: "bold", fontSize: 16 },
});
