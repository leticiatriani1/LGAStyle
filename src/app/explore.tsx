import { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const products = [
  {
    id: "1",
    name: "Camisa Polo",
    price: 129.9,
    image:
      "https://img.freepik.com/fotos-premium/modelo-de-camisa-de-polo-masculina_925613-3367.jpg",
  },
  {
    id: "2",
    name: "Jaqueta",
    price: 149.9,
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "3",
    name: "Calça Jeans Slim",
    price: 229.9,
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "4",
    name: "Tênis Casual White",
    price: 299.9,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "5",
    name: "Boné Black Gold",
    price: 89.9,
    image:
      "https://images.unsplash.com/photo-1521369909029-2afed882baee?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "6",
    name: "Bermuda Casual",
    price: 119.9,
    image:
      "https://images.unsplash.com/photo-1562157873-818bc0726f68?q=80&w=800&auto=format&fit=crop",
  },
];

export default function ExploreScreen() {
  const [cart, setCart] = useState<any[]>([]);

  const addToCart = (product: any) => {
    setCart([...cart, product]);

    Alert.alert("Carrinho", `${product.name} adicionado ao carrinho`);
  };

  const total = cart.reduce((acc, item) => acc + item.price, 0);

  const sendToWhatsApp = () => {
    if (cart.length === 0) {
      Alert.alert("Carrinho vazio", "Adicione produtos antes de finalizar.");
      return;
    }

    const productsList = cart
      .map((item) => `• ${item.name} - R$ ${item.price.toFixed(2)}`)
      .join("\n");

    const message = `Olá! Gostaria de fazer um pedido:\n\n${productsList}\n\nTotal: R$ ${total.toFixed(
      2,
    )}`;

    const phone = "5521998380390";

    Linking.openURL(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.logo}>LGA'S STYLE</Text>

        <Text style={styles.subtitle}>
          Elegância, atitude e estilo masculino premium.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Produtos em Destaque</Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.image} />

            <View style={styles.cardContent}>
              <Text style={styles.productName}>{item.name}</Text>

              <Text style={styles.price}>R$ {item.price.toFixed(2)}</Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => addToCart(item)}
              >
                <Text style={styles.buttonText}>Comprar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <View style={styles.cartContainer}>
        <Text style={styles.cartTitle}>Carrinho ({cart.length})</Text>

        {cart.length === 0 ? (
          <Text style={styles.emptyCart}>Nenhum produto adicionado.</Text>
        ) : (
          cart.map((item, index) => (
            <View key={index} style={styles.cartItem}>
              <Text style={styles.cartText}>{item.name}</Text>

              <Text style={styles.cartPrice}>R$ {item.price.toFixed(2)}</Text>
            </View>
          ))
        )}

        <Text style={styles.total}>Total: R$ {total.toFixed(2)}</Text>

        <TouchableOpacity
          style={styles.whatsappButton}
          onPress={sendToWhatsApp}
        >
          <Text style={styles.whatsappText}>Finalizar pelo WhatsApp</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        © 2026 LGA'S STYLE - Todos os direitos reservados.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },

  hero: {
    backgroundColor: "#000",
    paddingVertical: 50,
    alignItems: "center",
  },

  logo: {
    color: "#FFD700",
    fontSize: 32,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#fff",
    marginTop: 10,
    textAlign: "center",
    paddingHorizontal: 20,
  },

  sectionTitle: {
    color: "#FFD700",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
  },

  card: {
    flex: 1,
    margin: 8,
    backgroundColor: "#222",
    borderRadius: 15,
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: 180,
  },

  cardContent: {
    padding: 12,
  },

  productName: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  price: {
    color: "#FFD700",
    fontSize: 18,
    marginVertical: 10,
    fontWeight: "bold",
  },

  button: {
    backgroundColor: "#FFD700",
    padding: 10,
    borderRadius: 8,
  },

  buttonText: {
    textAlign: "center",
    color: "#000",
    fontWeight: "bold",
  },

  cartContainer: {
    padding: 20,
  },

  cartTitle: {
    color: "#FFD700",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
  },

  emptyCart: {
    color: "#999",
    marginBottom: 15,
  },

  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
    paddingBottom: 8,
  },

  cartText: {
    color: "#fff",
  },

  cartPrice: {
    color: "#FFD700",
    fontWeight: "bold",
  },

  total: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 20,
  },

  whatsappButton: {
    backgroundColor: "#25D366",
    padding: 15,
    borderRadius: 10,
  },

  whatsappText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },

  footer: {
    color: "#999",
    textAlign: "center",
    padding: 30,
  },
});
