import { Platform, Vibration } from "react-native";

export function vibrerCourte() {
  if (Platform.OS === "web") return;
  Vibration.vibrate(Platform.OS === "android" ? 200 : undefined);
}

export function vibrerDouble() {
  if (Platform.OS === "web") return;
  Vibration.vibrate(Platform.OS === "ios" ? [0, 500] : [0, 200, 150, 200]);
}

export function vibrerAlerte() {
  if (Platform.OS === "web") return;
  Vibration.vibrate(
    Platform.OS === "ios" ? [0, 500, 500] : [0, 300, 150, 300, 150, 300]
  );
}

export function arreterVibration() {
  if (Platform.OS === "web") return;
  Vibration.cancel();
}
