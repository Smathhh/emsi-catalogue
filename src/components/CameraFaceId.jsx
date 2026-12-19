import { useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { extraireSignatureVisage } from "../utilitaires/faceIdCamera";
import { vibrerCourte, vibrerDouble } from "../utilitaires/vibreur";

export default function CameraFaceId({
  titre = "Reconnaissance faciale",
  boutonLabel = "Scanner mon visage",
  onCapture,
  onAnnuler,
  apercuPhoto = null,
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [pret, setPret] = useState(false);
  const [analyse, setAnalyse] = useState(false);
  const [erreur, setErreur] = useState("");
  const cameraRef = useRef(null);

  if (!permission) return <View style={styles.conteneur} />;

  if (!permission.granted) {
    return (
      <View style={styles.conteneur}>
        <Text style={styles.titre}>{titre}</Text>
        <Text style={styles.texte}>
          L&apos;app a besoin de la caméra frontale pour votre Face ID.
        </Text>
        <Pressable style={styles.bouton} onPress={requestPermission}>
          <Text style={styles.texteBouton}>Autoriser la caméra</Text>
        </Pressable>
        {onAnnuler && (
          <Pressable style={styles.boutonSecondaire} onPress={onAnnuler}>
            <Text style={styles.texteSecondaire}>Annuler</Text>
          </Pressable>
        )}
      </View>
    );
  }

  async function capturer() {
    if (!cameraRef.current || !pret || analyse) return;
    setAnalyse(true);
    setErreur("");
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
      if (!photo?.uri) {
        throw new Error("La capture a échoué.");
      }
      const { facePhoto, faceSignature } = await extraireSignatureVisage(photo.uri);
      vibrerCourte();
      await onCapture({ facePhoto, faceSignature });
    } catch (err) {
      vibrerDouble();
      setErreur(err?.message ?? "Erreur lors de l'analyse du visage.");
    } finally {
      setAnalyse(false);
    }
  }

  return (
    <View style={styles.conteneur}>
      <Text style={styles.titre}>{titre}</Text>

      <View style={styles.cameraBox}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="front"
          onCameraReady={() => setPret(true)}
        />
        <View style={styles.ovaleContainer} pointerEvents="none">
          <View style={styles.ovale} />
        </View>
      </View>

      {apercuPhoto && (
        <Image source={{ uri: apercuPhoto }} style={styles.apercu} />
      )}

      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <Pressable
        style={[styles.bouton, (!pret || analyse) && styles.boutonDesactive]}
        onPress={capturer}
        disabled={!pret || analyse}
      >
        <Text style={styles.texteBouton}>
          {analyse ? "Analyse du visage..." : boutonLabel}
        </Text>
      </Pressable>

      {onAnnuler && (
        <Pressable style={styles.boutonSecondaire} onPress={onAnnuler}>
          <Text style={styles.texteSecondaire}>Annuler</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    gap: 12,
  },
  titre: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#172B4D",
    textAlign: "center",
  },
  texte: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
  },
  cameraBox: {
    width: 240,
    height: 300,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#0F172A",
    position: "relative",
  },
  camera: {
    flex: 1,
  },
  ovaleContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  ovale: {
    width: 165,
    height: 220,
    borderRadius: 110,
    borderWidth: 3,
    borderColor: "#38BDF8",
  },
  apercu: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: "#1D4ED8",
  },
  erreur: {
    color: "#DC2626",
    fontSize: 13,
    textAlign: "center",
  },
  bouton: {
    width: "100%",
    backgroundColor: "#1D4ED8",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  boutonDesactive: {
    opacity: 0.6,
  },
  texteBouton: {
    color: "white",
    fontWeight: "bold",
    fontSize: 15,
  },
  boutonSecondaire: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  texteSecondaire: {
    color: "#475569",
    fontWeight: "bold",
  },
});
