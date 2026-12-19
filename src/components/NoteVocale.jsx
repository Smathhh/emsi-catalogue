import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";

export default function NoteVocale() {
  const enregistreur = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const etat = useAudioRecorderState(enregistreur); // isRecording, durationMillis
  const [fichier, setFichier] = useState(null); // adresse du fichier enregistré
  const lecteur = useAudioPlayer(fichier);
  const [message, setMessage] = useState("");

  async function demarrer() {
    try {
      // 1. Demander 2. Vérifier
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setMessage("Micro refusé : autorisez-le dans les réglages.");
        return;
      }
      // 3. Utiliser
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await enregistreur.prepareToRecordAsync();
      enregistreur.record();
      setMessage("");
    } catch {
      setMessage("Impossible d'accéder au micro sur cet appareil.");
    }
  }

  async function arreter() {
    try {
      await enregistreur.stop();
      await setAudioModeAsync({ allowsRecording: false }); // le son repasse par le haut-parleur
      setFichier(enregistreur.uri);
    } catch {
      setMessage("Erreur lors de l'arrêt de l'enregistrement.");
    }
  }

  function ecouter() {
    lecteur.seekTo(0);
    lecteur.play();
  }

  const secondes = Math.floor(etat.durationMillis / 1000);

  return (
    <View style={styles.carte}>
      <Text style={styles.titre}>Note vocale pour le livreur</Text>
      {etat.isRecording ? (
        <Pressable style={[styles.bouton, styles.rouge]} onPress={arreter}>
          <Text style={styles.texteBouton}>Arrêter ({secondes} s)</Text>
        </Pressable>
      ) : (
        <Pressable style={styles.bouton} onPress={demarrer}>
          <Text style={styles.texteBouton}>
            {fichier ? "Réenregistrer" : "Enregistrer"}
          </Text>
        </Pressable>
      )}
      {fichier && !etat.isRecording && (
        <Pressable style={[styles.bouton, styles.vert]} onPress={ecouter}>
          <Text style={styles.texteBouton}>Écouter ma note</Text>
        </Pressable>
      )}
      {message !== "" && <Text style={styles.erreur}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { backgroundColor: "white", padding: 12, borderRadius: 8, gap: 8, marginBottom: 10 },
  titre: { fontWeight: "bold", color: "#172B4D" },
  bouton: { backgroundColor: "#1D4ED8", padding: 10, borderRadius: 8, alignItems: "center" },
  rouge: { backgroundColor: "#DC2626" },
  vert: { backgroundColor: "#16A34A" },
  texteBouton: { color: "white", fontWeight: "bold" },
  erreur: { color: "#DC2626" },
});
