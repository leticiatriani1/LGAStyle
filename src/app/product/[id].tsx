import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function ProductDetail() {
  const { id } = useLocalSearchParams();

  const products = [
    {
      id: "2",
      name: "Calça Jeans Premium",
      price: 149.9,
      description: "Calça jeans confortável e moderna.",
    },
    {
      id: "3",
      name: "Jaqueta de Couro",
      price: 299.9,
      description: "Jaqueta estilosa para qualquer ocasião.",
    },
    {
      id: "4",
      name: "Tênis Casual",
      price: 199.9,
      description: "Tênis confortável para o dia a dia.",
    },
  ];

  const product = products.find((p) => p.id === String(id));

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Produto não encontrado</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{product.name}</Text>
      <Text style={styles.price}>R$ {product.price}</Text>
      <Text style={styles.desc}>{product.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  title: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  price: { color: "#FFD700", marginTop: 10 },
  desc: { color: "#ccc", marginTop: 10 },

  text: { color: "#fff" },
});
