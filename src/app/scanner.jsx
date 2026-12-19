import { useCallback, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Accelerometer } from "expo-sensors";
import { articles } from "../data/Article";
import { usePanier } from "../store/panierStore";
import { vibrerCourte, vibrerDouble } from "../utilitaires/vibreur";

export default function Scanner() {
  // Tous les hooks AVANT les "return" conditionnels
  const [permission, requestPermission] = useCameraPermissions();
  const [enPause, setEnPause] = useState(false); // évite de scanner 30 fois par seconde
  const [lampe, setLampe] = useState(false);
  const [message, setMessage] = useState("Visez le QR code d'un produit");
  const [accel, setAccel] = useState({ x: 0, y: -1, z: 0 });
  const ajouter = usePanier((state) => state.ajouter);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web") return;
      Accelerometer.setUpdateInterval(100);
      const abonnement = Accelerometer.addListener(({ x, y, z }) => {
        setAccel({ x, y, z });
      });
      return () => abonnement.remove();
    }, [])
  );

  const angle = Math.round((Math.atan2(accel.x, -accel.y) * 180) / Math.PI);

  if (!permission) return <View />; // la réponse n'est pas encore connue

  if (!permission.granted) {
    return (
      <View style={styles.centre}>
        <Text style={styles.texte}>
          L&apos;app a besoin de la caméra pour scanner les produits.
        </Text>
        <Pressable style={styles.bouton} onPress={requestPermission}>
          <Text style={styles.texteBouton}>Autoriser la caméra</Text>
        </Pressable>
      </View>
    );
  }

  async function quandScanne({ data }) {
    setEnPause(true);
    if (!data.startsWith("EMSI-PRODUIT:")) {
      setMessage("Ce QR code n'est pas un produit EMSI");
      vibrerDouble();
    } else {
      const identifiant = data.split(":")[1]?.trim();
      const produit = articles.find(
        (a) => String(a.id) === identifiant || a.code === identifiant
      );
      if (!produit) {
        setMessage("Produit introuvable");
        vibrerDouble();
      } else {
        ajouter(produit);
        setMessage(produit.nom + " ajouté au panier");
        vibrerCourte();
      }
    }
    setTimeout(() => setEnPause(false), 1500); // prêt pour le prochain scan
  }

  function basculerLampe() {
    vibrerCourte();
    setLampe((precedent) => !precedent);
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.cameraWrapper}>
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          enableTorch={lampe}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={enPause ? undefined : quandScanne}
        />
        <View style={styles.overlayAccel} pointerEvents="none">
          <Text
            style={[
              styles.fleche,
              { transform: [{ rotate: `${-angle}deg` }] },
            ]}
          >
            ↑
          </Text>
          <Text style={styles.accelTexte}>
            x: {accel.x.toFixed(2)}  y: {accel.y.toFixed(2)}  ({angle}°)
          </Text>
        </View>
      </View>
      <View style={styles.bas}>
        <Text style={styles.message}>{message}</Text>
        <Pressable style={styles.bouton} onPress={basculerLampe}>
          <Text style={styles.texteBouton}>
            {lampe ? "Éteindre la lampe" : "Allumer la lampe"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { flex: 1, justifyContent: "center", alignItems: "center", padding: 25, gap: 15 },
  texte: { textAlign: "center", fontSize: 16, color: "#172B4D" },
  cameraWrapper: { flex: 1, position: "relative" },
  overlayAccel: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    backgroundColor: "rgba(23, 43, 77, 0.78)",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    alignItems: "center",
    gap: 2,
  },
  fleche: { color: "white", fontSize: 34, fontWeight: "bold", lineHeight: 38 },
  accelTexte: { color: "#E2E8F0", fontSize: 12, fontWeight: "600" },
  bas: { padding: 15, gap: 10, backgroundColor: "#172B4D" },
  message: { color: "white", textAlign: "center", fontSize: 16 },
  bouton: { backgroundColor: "#1D4ED8", padding: 14, borderRadius: 8, alignItems: "center" },
  texteBouton: { color: "white", fontWeight: "bold" },
});
