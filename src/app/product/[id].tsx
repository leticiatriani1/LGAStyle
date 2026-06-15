import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebaseConfig";

export default function ProductDetail() {
  const { id } = useLocalSearchParams();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, []);

  async function loadProduct() {
    try {
      const docRef = doc(db, "products", id as string);

      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setProduct({
          id: docSnap.id,
          ...docSnap.data(),
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Produto não encontrado</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image source={{ uri: product.image }} style={styles.image} />

      <Text style={styles.title}>{product.name}</Text>

      <Text style={styles.price}>R$ {product.price}</Text>

      <Text style={styles.description}>{product.description}</Text>

      <Text style={styles.stock}>Estoque: {product.stock}</Text>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Adicionar ao Carrinho</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    width: 280,
    height: 280,
    borderRadius: 15,
    marginBottom: 20,
  },

  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },

  price: {
    color: "#FFD700",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 10,
  },

  description: {
    color: "#ccc",
    fontSize: 16,
    textAlign: "center",
    marginTop: 15,
  },

  stock: {
    color: "#fff",
    marginTop: 15,
    fontSize: 16,
  },

  button: {
    backgroundColor: "#FFD700",
    padding: 15,
    borderRadius: 12,
    width: "100%",
    marginTop: 25,
  },

  buttonText: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#000",
    fontSize: 16,
  },
});
