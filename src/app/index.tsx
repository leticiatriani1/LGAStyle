import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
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

// ✅ Importação do Firebase com Auth
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

export default function Index() {
  // ✅ LISTA DE PRODUTOS ATUALIZADA
  const products = [
    {
      id: 3,
      name: "Jaqueta de Couro",
      price: 299.9,
      image: require("../../assets/images/jaqueta.jpg"),
      tipo: "roupa",
    },
    {
      id: 4,
      name: "Tênis Casual",
      price: 199.9,
      image: require("../../assets/images/tenis.jpg"),
      tipo: "calcado", // define se usa números
    },

    {
      id: 5,
      name: "Blusa Básica",
      price: 79.9,
      image: require("../../assets/images/blusabasica.png"),
      tipo: "roupa",
    },
    {
      id: 6,
      name: "Camisa Polo",
      price: 119.9,
      image: require("../../assets/images/blusapolo.png"),
      tipo: "roupa",
    },
    {
      id: 2,
      name: "Calça Jeans Premium",
      price: 149.9,
      image: require("../../assets/images/calcajeans.jpg"),
      tipo: "roupa", // define se usa tamanhos P/M/G}
    },
  ];

  const [cart, setCart] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [cartModal, setCartModal] = useState(false);
  const [favModal, setFavModal] = useState(false);

  const [variations, setVariations] = useState<
    Record<
      number,
      {
        color: string;
        size: string;
        quantity: number;
      }
    >
  >({});

  // ✅ Verifica se o usuário está logado
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/auth");
      }
    });
    return unsubscribe;
  }, []);

  // Inicializa variações padrão dos produtos
  useEffect(() => {
    const initial = {} as any;
    products.forEach((p) => {
      if (p.tipo === "calcado") {
        initial[p.id] = { color: "Preto", size: "40", quantity: 1 };
      } else {
        initial[p.id] = { color: "Preto", size: "M", quantity: 1 };
      }
    });
    setVariations(initial);
  }, []);

  // Carrega dados do Firebase
  useEffect(() => {
    const loadData = async () => {
      try {
        const cartSnap = await getDocs(collection(db, "cart"));
        setCart(cartSnap.docs.map((d) => d.data()));

        const favSnap = await getDocs(collection(db, "favorites"));
        setFavorites(favSnap.docs.map((d) => d.data()));
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
        Alert.alert("Erro", "Não foi possível carregar os dados");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Alternar favorito
  const toggleFavorite = async (item: any) => {
    try {
      const ref = doc(db, "favorites", String(item.id));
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
        Alert.alert("Removido", "Item removido dos favoritos");
      } else {
        await setDoc(ref, cleanItem);
        setFavorites((prev) => [...prev, cleanItem]);
        Alert.alert("Adicionado", "Item salvo nos favoritos");
      }
    } catch (err) {
      Alert.alert("Erro", "Não foi possível alterar favoritos");
    }
  };

  // Adicionar ao carrinho
  const addToCart = async (item: any) => {
    try {
      const vars = variations[item.id];
      const itemId = `${item.id}-${vars.color}-${vars.size}`;
      const existing = cart.find(
        (i) =>
          i.id === item.id && i.color === vars.color && i.size === vars.size,
      );

      if (existing) {
        const updated = {
          ...existing,
          quantity: existing.quantity + vars.quantity,
        };
        await setDoc(doc(db, "cart", itemId), updated);
        setCart((prev) =>
          prev.map((i) =>
            i.id === item.id && i.color === vars.color && i.size === vars.size
              ? updated
              : i,
          ),
        );
      } else {
        const newItem = {
          id: item.id,
          uniqueId: itemId,
          name: item.name,
          price: item.price,
          image: "local",
          color: vars.color,
          size: vars.size,
          quantity: vars.quantity,
        };
        await setDoc(doc(db, "cart", itemId), newItem);
        setCart((prev) => [...prev, newItem]);
      }

      Alert.alert("Sucesso", "Produto adicionado ao carrinho!");
    } catch (err) {
      Alert.alert("Erro", "Não foi possível adicionar ao carrinho");
    }
  };

  // Remover item do carrinho
  const removeFromCart = async (item: any) => {
    try {
      await deleteDoc(doc(db, "cart", item.uniqueId || String(item.id)));
      setCart((prev) => prev.filter((p) => p.uniqueId !== item.uniqueId));
    } catch (err) {
      Alert.alert("Erro", "Não foi possível remover o item");
    }
  };

  // Limpar todo o carrinho
  const clearCart = async () => {
    try {
      const snap = await getDocs(collection(db, "cart"));
      const promises = snap.docs.map((d) => deleteDoc(d.ref));
      await Promise.all(promises);
      setCart([]);
      Alert.alert("Concluído", "Carrinho limpo com sucesso");
    } catch (err) {
      Alert.alert("Erro", "Não foi possível limpar o carrinho");
    }
  };

  // Finalizar pedido via WhatsApp
  const finishOrder = async () => {
    if (cart.length === 0) {
      Alert.alert("Aviso", "Seu carrinho está vazio");
      return;
    }

    const items = cart
      .map(
        (i) =>
          `• ${i.name}\n   Cor: ${i.color} | Tamanho: ${i.size} | Qtd: ${i.quantity} | Valor: R$ ${(i.price * i.quantity).toFixed(2)}`,
      )
      .join("\n\n");

    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2);

    const message = `Olá! Gostaria de fazer o pedido:\n\n${items}\n\nTotal do pedido: R$ ${total}\n\nAguardando retorno, obrigado!`;
    const url = `https://wa.me/5521998380390?text=${encodeURIComponent(message)}`;

    try {
      if (typeof window !== "undefined") {
        const newWindow = window.open(url, "_blank", "noopener,noreferrer");
        if (!newWindow) window.location.assign(url);
        return;
      }
      await Linking.openURL(url);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível abrir o WhatsApp");
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const totalCart = cart
    .reduce((s, i) => s + i.price * i.quantity, 0)
    .toFixed(2);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.logo}>LGA'S Style</Text>
        <View style={styles.menu}>
          <Text style={styles.menuItem}>Início</Text>

          <TouchableOpacity
            onPress={() => setCartModal(true)}
            style={styles.menuButton}
          >
            <Text style={styles.menuItem}>🛒 {cart.length}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setFavModal(true)}
            style={styles.menuButton}
          >
            <Text style={styles.menuItem}>❤️ {favorites.length}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={async () => {
              try {
                await signOut(auth);
                router.replace("/auth");
              } catch (error) {
                Alert.alert("Erro", "Não foi possível sair da conta");
              }
            }}
            style={styles.menuButton}
          >
            <Text style={styles.menuItem}>🚪 Sair</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Busca */}
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Buscar produto..."
          placeholderTextColor="#888"
          value={search}
          onChangeText={setSearch}
          style={styles.search}
        />
      </View>

      {/* Banner */}
      <ImageBackground
        source={require("../../assets/images/lgasstyle.jpg")}
        style={styles.hero}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay}></View>
      </ImageBackground>

      {/* Lista de Produtos */}
      <View style={styles.products}>
        {filtered.map((item) => {
          const vars = variations[item.id] || {
            color: "Preto",
            size: item.tipo === "calcado" ? "40" : "M",
            quantity: 1,
          };
          const isFav = favorites.some((f) => f.id === item.id);

          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.imageContainer}>
                <ImageBackground
                  source={item.image}
                  style={styles.productImage}
                  resizeMode="cover"
                />
                <TouchableOpacity
                  onPress={() => toggleFavorite(item)}
                  style={styles.favButton}
                >
                  <Text style={styles.favIcon}>{isFav ? "❤️" : "🤍"}</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.price}>R$ {item.price.toFixed(2)}</Text>

              {/* Cor */}
              <Text style={styles.label}>Cor</Text>
              <View style={styles.optionsRow}>
                {["Preto", "Branco", "Azul"].map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() =>
                      setVariations((prev) => ({
                        ...prev,
                        [item.id]: { ...prev[item.id], color: c },
                      }))
                    }
                    style={[
                      styles.optionBtn,
                      vars.color === c && styles.optionSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        vars.color === c && styles.optionTextSelected,
                      ]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Tamanho - Ajustado conforme tipo do produto */}
              <Text style={styles.label}>Tamanho</Text>
              <View style={styles.optionsRow}>
                {item.tipo === "calcado"
                  ? // Tamanhos para tênis
                    ["39", "40", "41"].map((t) => (
                      <TouchableOpacity
                        key={t}
                        onPress={() =>
                          setVariations((prev) => ({
                            ...prev,
                            [item.id]: { ...prev[item.id], size: t },
                          }))
                        }
                        style={[
                          styles.optionBtn,
                          vars.size === t && styles.optionSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            vars.size === t && styles.optionTextSelected,
                          ]}
                        >
                          {t}
                        </Text>
                      </TouchableOpacity>
                    ))
                  : // Tamanhos para roupas
                    ["P", "M", "G"].map((t) => (
                      <TouchableOpacity
                        key={t}
                        onPress={() =>
                          setVariations((prev) => ({
                            ...prev,
                            [item.id]: { ...prev[item.id], size: t },
                          }))
                        }
                        style={[
                          styles.optionBtn,
                          vars.size === t && styles.optionSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.optionText,
                            vars.size === t && styles.optionTextSelected,
                          ]}
                        >
                          {t}
                        </Text>
                      </TouchableOpacity>
                    ))}
              </View>

              {/* Quantidade */}
              <Text style={styles.label}>Quantidade</Text>
              <View style={styles.quantityRow}>
                <TouchableOpacity
                  onPress={() =>
                    setVariations((prev) => ({
                      ...prev,
                      [item.id]: {
                        ...prev[item.id],
                        quantity:
                          prev[item.id].quantity > 1
                            ? prev[item.id].quantity - 1
                            : 1,
                      },
                    }))
                  }
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.qtyNumber}>{vars.quantity}</Text>

                <TouchableOpacity
                  onPress={() =>
                    setVariations((prev) => ({
                      ...prev,
                      [item.id]: {
                        ...prev[item.id],
                        quantity: prev[item.id].quantity + 1,
                      },
                    }))
                  }
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>

              {/* Botões */}
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => addToCart(item)}
              >
                <Text style={styles.addText}>Adicionar ao Carrinho</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailButton}
                onPress={() => router.push(`/product/${item.id}`)}
              >
                <Text style={styles.detailText}>Ver Detalhes</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      {/* Modal Carrinho */}
      <Modal visible={cartModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seu Carrinho</Text>

            {cart.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum produto adicionado</Text>
            ) : (
              <>
                {cart.map((item, i) => (
                  <View key={i} style={styles.cartItem}>
                    <View>
                      <Text style={styles.cartName}>{item.name}</Text>
                      <Text style={styles.cartDetails}>
                        Cor: {item.color} | Tamanho: {item.size} | Qtd:{" "}
                        {item.quantity}
                      </Text>
                      <Text style={styles.cartValue}>
                        R$ {(item.price * item.quantity).toFixed(2)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => removeFromCart(item)}
                      style={styles.removeBtn}
                    >
                      <Text style={styles.removeIcon}>❌</Text>
                    </TouchableOpacity>
                  </View>
                ))}

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total:</Text>
                  <Text style={styles.totalValue}>R$ {totalCart}</Text>
                </View>

                <TouchableOpacity style={styles.clearBtn} onPress={clearCart}>
                  <Text style={styles.clearText}>Limpar Carrinho</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={styles.whatsappButton}
              onPress={finishOrder}
            >
              <Text style={styles.whatsappText}>
                Finalizar Pedido no WhatsApp
              </Text>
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

      {/* Modal Favoritos */}
      <Modal visible={favModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Meus Favoritos</Text>

            {favorites.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum produto salvo</Text>
            ) : (
              favorites.map((item, i) => (
                <View key={i} style={styles.cartItem}>
                  <View>
                    <Text style={styles.cartName}>{item.name}</Text>
                    <Text style={styles.cartValue}>
                      R$ {item.price.toFixed(2)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleFavorite(item)}
                    style={styles.removeBtn}
                  >
                    <Text style={styles.removeIcon}>❌</Text>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#121212",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: { color: "#fff", fontSize: 16, marginTop: 10 },
  header: {
    backgroundColor: "#000",
    paddingTop: 45,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  logo: {
    color: "#FFD700",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 1,
  },
  menu: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    marginTop: 12,
    flexWrap: "wrap",
  },
  menuButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  menuItem: { color: "#fff", fontSize: 15, fontWeight: "500" },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  search: {
    backgroundColor: "#1E1E1E",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    color: "#FFFFFF",
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#333",
  },
  hero: { height: 200, width: width, marginBottom: 16 },
  heroOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroText: {
    color: "#FFD700",
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  products: { paddingHorizontal: 16, paddingBottom: 30 },
  card: {
    backgroundColor: "#1E1E1E",
    padding: 16,
    marginTop: 16,
    borderRadius: 16,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  imageContainer: { position: "relative", marginBottom: 12 },
  productImage: { width: "100%", height: 160, borderRadius: 12 },
  favButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 6,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  favIcon: { fontSize: 18 },
  productName: { color: "#FFFFFF", fontSize: 17, fontWeight: "600" },
  price: {
    color: "#FFD700",
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 8,
  },
  label: { color: "#CCCCCC", fontSize: 14, marginTop: 12, marginBottom: 6 },
  optionsRow: { flexDirection: "row", gap: 10 },
  optionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#444",
  },
  optionSelected: { backgroundColor: "#FFD700", borderColor: "#FFD700" },
  optionText: { color: "#FFFFFF", fontSize: 13 },
  optionTextSelected: { color: "#000000", fontWeight: "bold" },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 4,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    backgroundColor: "#2A2A2A",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#444",
  },
  qtyText: { color: "#FFFFFF", fontSize: 18, fontWeight: "bold" },
  qtyNumber: {
    color: "#FFFFFF",
    fontSize: 16,
    minWidth: 26,
    textAlign: "center",
  },
  addButton: {
    backgroundColor: "#FFD700",
    paddingVertical: 12,
    marginTop: 16,
    borderRadius: 10,
    alignItems: "center",
    elevation: 2,
  },
  addText: { fontWeight: "bold", fontSize: 15, color: "#000000" },
  detailButton: {
    backgroundColor: "#2A2A2A",
    paddingVertical: 10,
    marginTop: 10,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#444",
  },
  detailText: { color: "#FFFFFF", fontSize: 14, fontWeight: "500" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    margin: 20,
    padding: 24,
    borderRadius: 16,
    maxHeight: "88%",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#222",
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    marginVertical: 40,
    fontSize: 16,
  },
  cartItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  cartName: { fontSize: 15, fontWeight: "600", color: "#222" },
  cartDetails: { fontSize: 13, color: "#666", marginTop: 2 },
  cartValue: { fontSize: 14, color: "#222", marginTop: 4, fontWeight: "500" },
  removeBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
  },
  removeIcon: { fontSize: 18 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
  },
  totalLabel: { fontSize: 17, fontWeight: "bold", color: "#222" },
  totalValue: { fontSize: 20, fontWeight: "bold", color: "#222" },
  clearBtn: {
    backgroundColor: "#DC3545",
    padding: 10,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  clearText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
  whatsappButton: {
    backgroundColor: "#25D366",
    paddingVertical: 12,
    marginTop: 20,
    borderRadius: 10,
    elevation: 2,
  },
  whatsappText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
  },
  closeButton: {
    backgroundColor: "#333",
    paddingVertical: 10,
    marginTop: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  closeText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
  },
});
