import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { addDoc, collection } from "firebase/firestore";
import { db } from "../firebaseConfig";

interface Product {
  id: number;
  name: string;
  price: number;
  icon: string;
}

export default function Index() {
  const products: Product[] = [
    { id: 2, name: "Calça Jeans Premium", price: 149.9, icon: "👖" },
    { id: 3, name: "Jaqueta de Couro", price: 299.9, icon: "🧥" },
    { id: 4, name: "Tênis Casual", price: 199.9, icon: "👟" },
    { id: 5, name: "Polo Esportiva", price: 129.9, icon: "👕" },
    { id: 6, name: "Boné Premium", price: 89.9, icon: "🧢" },
    { id: 7, name: "Bermuda", price: 99.9, icon: "🩳" },
  ];

  const [cart, setCart] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");

  const addToCart = (product: Product) => {
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }

    Alert.alert("Carrinho", `${product.name} adicionado ao carrinho`);
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((item) => item.id !== id));
  };
  const saveFavorite = async (product: Product) => {
    console.log("clicou no favorito");

    try {
      console.log("tentando salvar no firestore...");

      await addDoc(collection(db, "favorites"), {
        productName: product.name,
        price: product.price,
        createdAt: new Date(),
      });

      console.log("salvou com sucesso");

      Alert.alert("Sucesso", `${product.name} foi favoritado ❤️`);
    } catch (error) {
      console.log("ERRO FIREBASE:", error);
      Alert.alert("Erro", "Não foi possível salvar o favorito.");
    }
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const sendToWhatsApp = () => {
    if (cart.length === 0) {
      Alert.alert("Carrinho vazio", "Adicione produtos antes de finalizar.");
      return;
    }
    const items = cart
      .map(
        (item) =>
          `• ${item.name} (${item.quantity}x) - R$ ${(item.price * item.quantity).toFixed(2)}`,
      )
      .join("\n");

    const message = `Olá! Gostaria de fazer um pedido:\n\n${items}\n\nTotal: R$ ${totalPrice.toFixed(2)}`;

    const phone = "5521998380390";

    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;

    if (typeof window !== "undefined") {
      window.location.href = url;
    }
  };
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>LGA'S Style</Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
          <TouchableOpacity onPress={() => router.push("/favorites")}>
            <Text style={{ fontSize: 22 }}>❤️</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={styles.cart}>🛒 {totalItems}</Text>
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={true}
        ListHeaderComponent={
          <>
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>Seu estilo sua marca</Text>

              <Text style={styles.heroSubtitle}>
                Moda masculina para homens que vivem com autenticidade.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Nossos Produtos</Text>

            <TextInput
              style={styles.searchInput}
              placeholder="🔍 Buscar produto..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
            />
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.icon}>{item.icon}</Text>

            <Text style={styles.productName}>{item.name}</Text>

            <Text style={styles.price}>R$ {item.price.toFixed(2)}</Text>

            <TouchableOpacity
              style={styles.button}
              onPress={() => addToCart(item)}
            >
              <Text style={styles.buttonText}>Adicionar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: "#ff4d6d",
                padding: 10,
                borderRadius: 10,
                width: "100%",
                marginTop: 10,
              }}
              onPress={() => saveFavorite(item)}
            >
              <Text
                style={{
                  color: "#fff",
                  textAlign: "center",
                  fontWeight: "bold",
                }}
              >
                ❤️ Favoritar
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                backgroundColor: "#444",
                padding: 10,
                borderRadius: 10,
                width: "100%",
                marginTop: 10,
              }}
              onPress={() => router.push(`/product/${item.id}`)}
            >
              <Text
                style={{
                  color: "#fff",
                  textAlign: "center",
                  fontWeight: "bold",
                }}
              >
                👀 Ver Detalhes
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Carrinho de Compras</Text>

          <ScrollView>
            {cart.length === 0 ? (
              <Text style={{ textAlign: "center" }}>Carrinho vazio</Text>
            ) : (
              cart.map((item) => (
                <View key={item.id} style={styles.cartItem}>
                  <View>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "bold",
                      }}
                    >
                      {item.name}
                    </Text>

                    <Text>
                      {item.quantity}x • R$ {item.price.toFixed(2)}
                    </Text>

                    <Text
                      style={{
                        color: "#25D366",
                      }}
                    >
                      Subtotal: R$ {(item.price * item.quantity).toFixed(2)}
                    </Text>
                  </View>

                  <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                    <Text style={styles.remove}>❌</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </ScrollView>

          <Text style={styles.total}>Total: R$ {totalPrice.toFixed(2)}</Text>

          <TouchableOpacity
            style={styles.whatsappButton}
            onPress={sendToWhatsApp}
          >
            <Text style={styles.whatsappText}>Finalizar pelo WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { marginTop: 10 }]}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.buttonText}>Fechar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    backgroundColor: "#000",
  },

  logo: {
    color: "#FFD700",
    fontSize: 24,
    fontWeight: "bold",
  },

  cart: {
    color: "#FFD700",
    fontSize: 20,
  },

  hero: {
    padding: 30,
    alignItems: "center",
  },

  heroTitle: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
  },

  heroSubtitle: {
    color: "#ccc",
    marginTop: 10,
    textAlign: "center",
  },

  sectionTitle: {
    color: "#fff",
    fontSize: 24,
    textAlign: "center",
    marginVertical: 20,
  },

  card: {
    backgroundColor: "#2d2d2d",
    margin: 10,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
  },

  icon: {
    fontSize: 50,
  },

  productName: {
    color: "#fff",
    fontSize: 18,
    marginTop: 10,
  },

  price: {
    color: "#FFD700",
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 10,
  },

  button: {
    backgroundColor: "#FFD700",
    padding: 10,
    borderRadius: 10,
    width: "100%",
  },

  buttonText: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#000",
  },

  modalContainer: {
    flex: 1,
    padding: 20,
    marginTop: 50,
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },

  remove: {
    fontSize: 20,
  },

  total: {
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 20,
  },

  whatsappButton: {
    backgroundColor: "#25D366",
    padding: 15,
    borderRadius: 10,
    width: "100%",
  },

  whatsappText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },
  searchInput: {
    backgroundColor: "#2d2d2d",
    marginHorizontal: 15,
    marginBottom: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 10,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#FFD700",
  },
});
