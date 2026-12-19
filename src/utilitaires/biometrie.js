import { Platform } from "react-native";
import * as LocalAuthentication from "expo-local-authentication";

export async function detecterTypeBiometrie() {
  if (Platform.OS === "web") return "Web";

  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return "Face ID";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return "Touch ID / Empreinte";
  }
  if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
    return "Iris";
  }
  return "Code du téléphone";
}

export async function authentifierFaceId(message = "Déverrouiller avec Face ID") {
  if (Platform.OS === "web") {
    return { ok: true, methode: "Web", raison: "" };
  }

  const methode = await detecterTypeBiometrie();
  const aUnCapteur = await LocalAuthentication.hasHardwareAsync();
  if (!aUnCapteur) {
    return {
      ok: false,
      methode: "Indisponible",
      raison: "Aucun capteur biométrique détecté sur cet appareil.",
    };
  }

  const estConfigure = await LocalAuthentication.isEnrolledAsync();
  if (!estConfigure) {
    return {
      ok: false,
      methode,
      raison: `${methode} n'est pas configuré dans les réglages du téléphone.`,
    };
  }

  const resultat = await LocalAuthentication.authenticateAsync({
    promptMessage: message,
    cancelLabel: "Annuler",
    fallbackLabel: "Utiliser le code",
    disableDeviceFallback: false,
  });

  return {
    ok: resultat.success,
    methode,
    raison: resultat.success
      ? ""
      : resultat.error === "user_cancel"
        ? "Authentification annulée."
        : "Échec de l'authentification.",
  };
}
