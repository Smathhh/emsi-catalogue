import * as Location from "expo-location";

// Renvoie { latitude, longitude, ville } ou null si refusé / impossible
export async function lirePosition() {
  try {
    // 1. Demander la permission
    const { status } = await Location.requestForegroundPermissionsAsync();
    // 2. Vérifier la réponse
    if (status !== "granted") {
      console.warn("Permission de localisation refusée :", status);
      return null;
    }
    // 3. Lire la position (latitude = Y, longitude = X)
    let pos = null;
    try {
      pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    } catch (err) {
      console.warn("getCurrentPositionAsync a échoué, tentative avec getLastKnownPositionAsync :", err);
      pos = await Location.getLastKnownPositionAsync();
    }
    if (!pos?.coords) return null;
    const { latitude, longitude } = pos.coords;

    // Bonus : transformer les coordonnées en nom de ville (géocodage inverse)
    let ville = null;
    try {
      const [adresse] = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      ville = adresse?.city ?? adresse?.region ?? null;
    } catch {
      // pas grave : on garde les coordonnées sans la ville
    }

    return { latitude, longitude, ville };
  } catch (err) {
    console.warn("Erreur lors de la lecture de la position :", err);
    return null; // GPS désactivé, pas de signal... : la commande part quand même
  }
}
