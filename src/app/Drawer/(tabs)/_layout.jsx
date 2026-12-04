import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { usePanier } from "../../../store/panierStore";

export default function TabsLayout() {
  const nombre = usePanier((state) =>
    state.articles.reduce((somme, a) => somme + a.quantite, 0)
  );

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: "Articles" }}
      />

      <Tabs.Screen
        name="client"
        options={{ title: "Clients" }}
      />
       <Tabs.Screen
        name="profile"
        options={{ title: "PROFILES" }}
      />

      <Tabs.Screen
        name="panier"
        options={{
          title: "Panier",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart-outline" size={size} color={color} />
          ),
          tabBarBadge: nombre > 0 ? nombre : undefined,
        }}
      />

    </Tabs>
  );
}