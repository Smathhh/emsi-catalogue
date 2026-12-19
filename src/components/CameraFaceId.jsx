import { useCallback, useEffect, useRef, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import {
  creerModeleVisage,
  extraireSignatureVisage,
} from "../utilitaires/faceIdCamera";
import { vibrerCourte, vibrerDouble } from "../utilitaires/vibreur";

function attendre(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function CameraFaceId({
  titre = "Reconnaissance faciale",
  boutonLabel,
  mode = "verification",
  autoDemarrer = mode === "verification",
  onCapture,
  onAnnuler,
  apercuPhoto = null,
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [pret, setPret] = useState(false);
  const [analyse, setAnalyse] = useState(false);
  const [statut, setStatut] = useState("");
  const [erreur, setErreur] = useState("");

  const cameraRef = useRef(null);
  const monteRef = useRef(true);
  const autoLanceRef = useRef(false);
  const demandePermRef = useRef(false);
  const onCaptureRef = useRef(onCapture);

  useEffect(() => {
    onCaptureRef.current = onCapture;
  }, [onCapture]);

  useEffect(() => {
    monteRef.current = true;
    return () => {
      monteRef.current = false;
    };
  }, []);

  // Demande automatique d'accès à la caméra dès l'ouverture
  useEffect(() => {
    if (
      permission &&
      !permission.granted &&
      permission.canAskAgain &&
      !demandePermRef.current
    ) {
      demandePermRef.current = true;
      requestPermission().catch(() => {});
    }
  }, [permission, requestPermission]);

  const lancerAction = useCallback(async () => {
    if (!cameraRef.current || !pret || analyse) return;
    setAnalyse(true);
    setErreur("");

    try {
      if (mode === "entrainement") {
        const samples = [];
        const photos = [];
        const totalCaptures = 3;

        for (let i = 1; i <= totalCaptures; i++) {
          if (!monteRef.current || !cameraRef.current) return;
          setStatut(`Entraînement IA : capture ${i}/${totalCaptures}...`);
          const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
          if (!photo?.uri) {
            throw new Error("La capture a échoué.");
          }
          const { facePhoto, sample } = await extraireSignatureVisage(photo.uri);
          samples.push(sample);
          photos.push(facePhoto);
          if (i < totalCaptures) {
            await attendre(550);
          }
        }

        if (!monteRef.current) return;
        const faceSignature = creerModeleVisage(samples);
        const photoPrincipale = photos[1] ?? photos[0];
        vibrerCourte();
        setStatut("Entraînement terminé ✓");
        await onCaptureRef.current({
          facePhoto: photoPrincipale,
          faceSignature,
        });
      } else {
        setStatut("Analyse du visage...");
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.5 });
        if (!photo?.uri) {
          throw new Error("La capture a échoué.");
        }
        const { facePhoto, sample } = await extraireSignatureVisage(photo.uri);
        if (!monteRef.current) return;
        await onCaptureRef.current({ facePhoto, sample });
        if (monteRef.current) setStatut("");
      }
    } catch (err) {
      if (!monteRef.current) return;
      vibrerDouble();
      setStatut("");
      setErreur(err?.message ?? "Erreur lors de l'analyse du visage.");
    } finally {
      if (monteRef.current) setAnalyse(false);
    }
  }, [analyse, mode, pret]);

  // Démarrage automatique quand la caméra est prête
  useEffect(() => {
    if (!autoDemarrer || !pret || autoLanceRef.current) return;
    autoLanceRef.current = true;
    const delai = mode === "entrainement" ? 800 : 700;
    const timer = setTimeout(() => {
      if (monteRef.current) {
        lancerAction();
      }
    }, delai);
    return () => clearTimeout(timer);
  }, [autoDemarrer, lancerAction, mode, pret]);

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

  const labelParDefaut =
    mode === "entrainement"
      ? "Lancer l'entraînement (3 captures)"
      : "Scanner à nouveau";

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
      </View>

      {apercuPhoto && (
        <Image source={{ uri: apercuPhoto }} style={styles.apercu} />
      )}

      {statut !== "" && <Text style={styles.statut}>{statut}</Text>}
      {erreur !== "" && <Text style={styles.erreur}>{erreur}</Text>}

      <Pressable
        style={[styles.bouton, (!pret || analyse) && styles.boutonDesactive]}
        onPress={lancerAction}
        disabled={!pret || analyse}
      >
        <Text style={styles.texteBouton}>
          {analyse
            ? statut || "Analyse en cours..."
            : boutonLabel ?? labelParDefaut}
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
    width: "100%",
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
    width: "100%",
    height: 320,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#0F172A",
  },
  camera: {
    flex: 1,
  },
  apercu: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: "#1D4ED8",
  },
  statut: {
    color: "#1D4ED8",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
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
