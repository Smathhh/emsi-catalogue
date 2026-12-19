import { useEffect } from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { initDB } from "../Db/database";
import { store } from "../redux/store";

// Navigation principale : choisit les écrans selon que l'utilisateur est connecté ou non
function RootNavigator() {
  const { user } = useAuth();
  const estConnecte = user !== null;

  return (
    <Stack>
      {/* Écrans accessibles UNIQUEMENT si connecté */}
      <Stack.Protected guard={estConnecte}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="Drawer" options={{ headerShown: false }} />
        <Stack.Screen name="details" options={{ title: "Détails article" }} />
        <Stack.Screen name="detail-client" options={{ title: "Détail client" }} />
        <Stack.Screen
          name="commandes-sauvegardees"
          options={{ title: "Commandes sauvegardées" }}
        />
        <Stack.Screen name="scanner" options={{ title: "Scanner un produit" }} />
        <Stack.Screen name="etiquettes" options={{ title: "QR codes produits" }} />
      </Stack.Protected>

      {/* Écran accessible UNIQUEMENT si NON connecté */}
      <Stack.Protected guard={!estConnecte}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="inscription" options={{ title: "Inscription Face ID" }} />
      </Stack.Protected>
    </Stack>
  );
}

// Le Provider entoure TOUTE l'application
export default function RootLayout() {
  useEffect(() => {
    initDB().catch((err) => {
      console.error("Erreur lors de l'initialisation de la base SQLite :", err);
    });
  }, []);

  return (
    <Provider store={store}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </Provider>
  );
}
