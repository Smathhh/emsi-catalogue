import { Drawer } from "expo-router/drawer";
import { Pressable, Text } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { usePanier } from "../../store/panierStore";

export default function DrawerLayout() {
  const { user, logout } = useAuth();
  const estAdmin = user?.role === "admin";
  const total = usePanier((state) =>
    state.articles.reduce((somme, a) => somme + a.prix * a.quantite, 0)
  );

  return (
    <Drawer
      screenOptions={{
        drawerActiveTintColor: "#1D4ED8",
        // Bouton "Déconnexion" en haut à droite de chaque écran du Drawer
        headerRight: () => (
          <Pressable onPress={logout} style={{ marginRight: 15 }}>
            <Text style={{ color: "#DC2626", fontWeight: "bold" }}>Déconnexion</Text>
          </Pressable>
        )
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{ title: "Bonjour " + user?.nom + " — " + total + " DH", drawerLabel: "Accueil" }}
      />
      <Drawer.Screen
        name="commandes"
        options={{ title: "Mes commandes", drawerLabel: "Mes commandes" }}
      />
      <Drawer.Screen
        name="commandes-sauvegardees"
        options={{ title: "Commandes sauvegardées", drawerLabel: "Commandes sauvegardées" }}
      />
      <Drawer.Screen
        name="parametre"
        options={{ title: "Paramètres", drawerLabel: "Paramètres" }}
      />
      <Drawer.Screen
        name="apropos"
        options={{ title: "À propos", drawerLabel: "À propos" }}
      />
      <Drawer.Protected guard={estAdmin}>
        <Drawer.Screen
          name="chiffredaffaire"
          options={{ title: "Chiffre d'affaires", drawerLabel: "Chiffre d'affaires" }}
        />
      </Drawer.Protected>
    </Drawer>
  );
}
