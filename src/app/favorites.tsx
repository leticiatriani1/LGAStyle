import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { db } from "../firebaseConfig";

export default function Favorites() {
  const [favorites, setFavorites] = useState<any[]>([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "favorites"));

      const data = querySnapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      setFavorites(data);
    } catch (error) {
      console.log(error);
    }
  };

  const removeFavorite = async (id: string) => {
    try {
      await deleteDoc(doc(db, "favorites", id));

      setFavorites(favorites.filter((item) => item.id !== id));

      Alert.alert("Sucesso", "Favorito removido!");
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível remover.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>❤️ Meus Favoritos</Text>

      {favorites.length === 0 ? (
        <Text style={styles.empty}>Nenhum produto favoritado.</Text>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View>
                <Text style={styles.name}>{item.productName}</Text>

                <Text style={styles.price}>R$ {item.price}</Text>
              </View>

              <TouchableOpacity onPress={() => removeFavorite(item.id)}>
                <Text style={styles.delete}>🗑️</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#1a1a1a",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFD700",
    textAlign: "center",
    marginBottom: 20,
  },

  empty: {
    color: "#fff",
    textAlign: "center",
    marginTop: 30,
  },

  card: {
    backgroundColor: "#2d2d2d",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  price: {
    color: "#FFD700",
    marginTop: 5,
    fontSize: 16,
  },

  delete: {
    fontSize: 24,
  },
});
