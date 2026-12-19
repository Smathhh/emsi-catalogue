import { useCallback } from "react";
import { Platform } from "react-native";
import { useFocusEffect } from "expo-router";
import { Accelerometer } from "expo-sensors";

// Appelle quandSecoue() quand on secoue le téléphone, SEULEMENT si l'écran est affiché
export function useSecousse(quandSecoue) {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web") return;
      Accelerometer.setUpdateInterval(200); // 5 mesures par seconde
      const abonnement = Accelerometer.addListener(({ x, y, z }) => {
        const force = Math.sqrt(x * x + y * y + z * z); // environ 1 au repos (la gravité)
        if (force > 2.2) quandSecoue();
      });
      return () => abonnement.remove(); // on se désabonne en quittant l'écran
    }, [quandSecoue])
  );
}
