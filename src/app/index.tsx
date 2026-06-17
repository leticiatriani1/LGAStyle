import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";

import { db } from "../firebaseConfig";

export default function Index() {
  const products = [
    {
      id: 2,
      name: "Calça Jeans Premium",
      price: 149.9,
      image: require("../../assets/images/calcajeans.jpg"),
    },
    {
      id: 3,
      name: "Jaqueta de Couro",
      price: 299.9,
      image: require("../../assets/images/jaqueta.jpg"),
    },
    {
      id: 4,
      name: "Tênis Casual",
      price: 199.9,
      image: require("../../assets/images/tenis.jpg"),
    },
  ];

  const [cart, setCart] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [search, setSearch] = useState("");

  const [cartModal, setCartModal] = useState(false);
  const [favModal, setFavModal] = useState(false);

  // 🔥 NOVO: variações
  const [selectedColor, setSelectedColor] = useState("Preto");
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);

  // ================= FIREBASE =================
  useEffect(() => {
    const loadCart = async () => {
      const snap = await getDocs(collection(db, "cart"));
      setCart(snap.docs.map((d) => d.data()));
    };

    const loadFav = async () => {
      const snap = await getDocs(collection(db, "favorites"));
      setFavorites(snap.docs.map((d) => d.data()));
    };

    loadCart();
    loadFav();
  }, []);

  // ================= FAVORITOS =================
  const toggleFavorite = async (item: any) => {
    const ref = doc(db, "favorites", item.id.toString());

    const exists = favorites.some((f) => f.id === item.id);

    const cleanItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: "local",
    };

    if (exists) {
      await deleteDoc(ref);
      setFavorites((prev) => prev.filter((p) => p.id !== item.id));
    } else {
      await setDoc(ref, cleanItem);
      setFavorites((prev) => [...prev, cleanItem]);
    }
  };

  // ================= CARRINHO =================
  const addToCart = async (item: any) => {
    const ref = doc(db, "cart", item.id.toString());

    const cleanItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: "local",

      // 🔥 NOVO
      color: selectedColor,
      size: selectedSize,
      quantity: quantity,
    };

    await setDoc(ref, cleanItem);
    setCart((prev) => [...prev, cleanItem]);
  };

  const removeFromCart = async (item: any) => {
    const ref = doc(db, "cart", item.id.toString());
    await deleteDoc(ref);
    setCart((prev) => prev.filter((p) => p.id !== item.id));
  };

  // ================= WHATSAPP =================
  const finishOrder = async () => {
    if (cart.length === 0) {
      Alert.alert("Carrinho vazio");
      return;
    }

    const items = cart
      .map(
        (i) =>
          `• ${i.name} (${i.color}/${i.size}) x${i.quantity} - R$ ${i.price}`,
      )
      .join("\n");

    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2);

    const message = `Olá! Pedido:\n\n${items}\n\nTotal: R$ ${total}`;

    const url = `https://wa.me/5521998380390?text=${encodeURIComponent(message)}`;

    try {
      if (typeof window !== "undefined") {
        const newWindow = window.open(url, "_blank", "noopener,noreferrer");
        if (!newWindow) window.location.assign(url);
        return;
      }

      await Linking.openURL(url);
    } catch (err) {
      Alert.alert("Erro ao abrir WhatsApp");
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.logo}>LGA'S Style</Text>

        <View style={styles.menu}>
          <Text style={styles.menuItem}>Início</Text>

          <TouchableOpacity onPress={() => setCartModal(true)}>
            <Text style={styles.menuItem}>🛒 {cart.length}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setFavModal(true)}>
            <Text style={styles.menuItem}>❤️ {favorites.length}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SEARCH */}
      <TextInput
        placeholder="Buscar..."
        placeholderTextColor="#999"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* BANNER (NÃO MEXIDO) */}
      <ImageBackground
        source={require("../../assets/images/lgasstyle.jpg")}
        style={styles.hero}
      />

      {/* PRODUTOS */}
      <View style={styles.products}>
        {filtered.map((item) => (
          <View key={item.id} style={styles.card}>
            <ImageBackground source={item.image} style={styles.productImage} />

            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.price}>R$ {item.price.toFixed(2)}</Text>

            {/* COR */}
            <Text style={{ color: "#fff" }}>Cor</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {["Preto", "Branco", "Azul"].map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setSelectedColor(c)}
                  style={{
                    padding: 5,
                    backgroundColor: selectedColor === c ? "#FFD700" : "#333",
                    marginRight: 5,
                  }}
                >
                  <Text style={{ color: "#fff" }}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* TAMANHO */}
            <Text style={{ color: "#fff", marginTop: 5 }}>Tamanho</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {["P", "M", "G"].map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setSelectedSize(s)}
                  style={{
                    padding: 5,
                    backgroundColor: selectedSize === s ? "#FFD700" : "#333",
                    marginRight: 5,
                  }}
                >
                  <Text style={{ color: "#fff" }}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* QUANTIDADE */}
            <Text style={{ color: "#fff", marginTop: 5 }}>Quantidade</Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => setQuantity(quantity > 1 ? quantity - 1 : 1)}
                style={{ padding: 5, backgroundColor: "#333" }}
              >
                <Text style={{ color: "#fff" }}>-</Text>
              </TouchableOpacity>

              <Text style={{ color: "#fff", marginHorizontal: 10 }}>
                {quantity}
              </Text>

              <TouchableOpacity
                onPress={() => setQuantity(quantity + 1)}
                style={{ padding: 5, backgroundColor: "#333" }}
              >
                <Text style={{ color: "#fff" }}>+</Text>
              </TouchableOpacity>
            </View>

            {/* BOTÕES */}
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => addToCart(item)}
            >
              <Text>Adicionar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.addButton, { backgroundColor: "#444" }]}
              onPress={() => router.push(`/product/${item.id}`)}
            >
              <Text style={{ color: "#fff" }}>Ver Detalhes</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* CARRINHO */}
      <Modal visible={cartModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Carrinho</Text>

            {cart.length === 0 ? (
              <Text>Nenhum item</Text>
            ) : (
              cart.map((item, i) => (
                <View key={i} style={styles.cartItem}>
                  <Text>
                    {item.name} ({item.color}/{item.size}) x{item.quantity}
                  </Text>

                  <TouchableOpacity onPress={() => removeFromCart(item)}>
                    <Text>❌</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

            <TouchableOpacity
              style={styles.whatsappButton}
              onPress={finishOrder}
            >
              <Text style={styles.whatsappText}>Finalizar WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setCartModal(false)}
            >
              <Text style={styles.closeText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* FAVORITOS (SEM MUDAR) */}
      <Modal visible={favModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Favoritos</Text>

            {favorites.length === 0 ? (
              <Text>Nenhum favorito</Text>
            ) : (
              favorites.map((item, i) => (
                <View key={i} style={styles.cartItem}>
                  <Text>
                    {item.name} - R$ {item.price}
                  </Text>

                  <TouchableOpacity onPress={() => toggleFavorite(item)}>
                    <Text>❌</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setFavModal(false)}
            >
              <Text style={styles.closeText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* STYLE SEM ALTERAR */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
  },

  header: {
    backgroundColor: "#000",
    paddingTop: 50,
    padding: 20,
  },

  logo: {
    color: "#FFD700",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
  },

  menu: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
    marginTop: 10,
  },

  menuItem: {
    color: "#fff",
    fontSize: 18,
  },

  search: {
    backgroundColor: "#222",
    margin: 15,
    padding: 12,
    borderRadius: 10,
    color: "#fff",
  },

  hero: {
    height: 350,
  },

  products: {
    padding: 20,
  },

  card: {
    width: "100%",
    backgroundColor: "#1C1C1C",
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 25,

    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  productImage: {
    width: "100%",
    height: 250,
  },

  cardContent: {
    padding: 15,
  },

  productName: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 10,
  },

  price: {
    color: "#FFD700",
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 15,
  },

  addButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
  },

  modalContent: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 10,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },

  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },

  whatsappButton: {
    backgroundColor: "#25D366",
    padding: 12,
    marginTop: 15,
    borderRadius: 8,
  },

  whatsappText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  closeButton: {
    backgroundColor: "#333",
    padding: 12,
    marginTop: 10,
    borderRadius: 8,
  },

  closeText: {
    color: "#fff",
    textAlign: "center",
  },
});
