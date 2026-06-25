import { router, useLocalSearchParams } from "expo-router";
import {
  Dimensions,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function ProductDetail() {
  const { id } = useLocalSearchParams();

  const products = [
    {
      id: "2",
      name: "Calça Jeans Premium",
      price: 149.9,
      description:
        "Calça jeans de alta qualidade, tecido resistente e confortável. Modelo tradicional que combina com diversas ocasiões, com caimento perfeito e durabilidade garantida.",
      composition: "98% Algodão, 2% Elastano",
      care: "Lavar com água fria, não usar alvejante, secar à sombra, passar a ferro em temperatura média.",
      image: require("../../../assets/images/calcajeans.jpg"),
      type: "roupa",
    },
    {
      id: "3",
      name: "Jaqueta de Couro",
      price: 299.9,
      description:
        "Jaqueta com acabamento premium, estilo moderno e sofisticado. Ideal para dias mais frios e para compor looks casuais ou mais arrumados, com excelente resistência.",
      composition: "Couro sintético de alta resistência, forro em poliéster",
      care: "Limpeza apenas com pano úmido e sabão neutro, não lavar na máquina, não alvejar.",
      image: require("../../../assets/images/jaqueta.jpg"),
      type: "roupa",
    },

    {
      id: "4",
      name: "Tênis Casual",
      price: 199.9,
      description:
        "Tênis leve e confortável para uso diário, solado antiderrapante e design moderno. Proporciona estabilidade e conforto durante todo o dia, perfeito para caminhadas e atividades leves.",
      composition:
        "Cabedal em tecido resistente, solado em borracha de alta durabilidade",
      care: "Lavar com escova macia e sabão neutro, secar em local arejado longe do calor direto.",
      image: require("../../../assets/images/tenis.jpg"),
      type: "calcado",
    },
    {
      id: "5",
      name: "Blusa Básica",
      price: 79.9,
      description:
        "Blusa básica versátil, macia ao toque e com excelente caimento. Peça essencial para o guarda-roupa, combina com qualquer estilo e é perfeita para o dia a dia.",
      composition: "100% Algodão",
      care: "Lavar com cores semelhantes, não usar secadora em temperatura alta, passar a ferro pelo avesso.",
      image: require("../../../assets/images/blusabasica.png"),
      type: "roupa",
    },
    {
      id: "6",
      name: "Camisa Polo",
      price: 119.9,
      description:
        "Camisa polo com tecido respirável e durável. Modelo clássico que garante conforto e elegância, ideal para ocasiões casuais ou de trabalho.",
      composition: "Piquet 100% Algodão",
      care: "Lavar em temperatura amena, não usar alvejante, passar a ferro com cuidado.",
      image: require("../../../assets/images/blusapolo.png"),
      type: "roupa",
    },
  ];

  const product = products.find((p) => p.id === String(id));

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Produto não encontrado</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scrollContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
          <Text style={styles.backIconText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>Detalhes do Produto</Text>
      </View>

      {/* Imagem do Produto */}
      <ImageBackground
        source={product.image}
        style={styles.productImage}
        resizeMode="contain"
      />

      {/* Informações */}
      <View style={styles.infoContainer}>
        <Text style={styles.title}>{product.name}</Text>
        <Text style={styles.price}>R$ {product.price.toFixed(2)}</Text>

        <View style={styles.detailsBox}>
          <Text style={styles.sectionTitle}>Descrição</Text>
          <Text style={styles.text}>{product.description}</Text>

          <Text style={styles.sectionTitle}>Composição</Text>
          <Text style={styles.text}>{product.composition}</Text>

          <Text style={styles.sectionTitle}>Instruções de Conservação</Text>
          <Text style={styles.text}>{product.care}</Text>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={() => router.back()}>
          <Text style={styles.addText}>Voltar para a Loja</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: "#121212",
  },
  container: {
    flex: 1,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 45,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#222",
  },
  backIcon: {
    padding: 8,
  },
  backIconText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  pageTitle: {
    color: "#FFD700",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 12,
  },
  productImage: {
    width: width,
    height: 280,
    backgroundColor: "#1E1E1E",
    marginVertical: 16,
  },
  infoContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  title: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  price: {
    color: "#FFD700",
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 24,
  },
  detailsBox: {
    backgroundColor: "#1E1E1E",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
    marginBottom: 24,
  },
  sectionTitle: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 16,
    marginBottom: 6,
  },
  text: {
    color: "#ccc",
    fontSize: 15,
    lineHeight: 22,
  },
  backBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 20,
  },
  backText: {
    color: "#000",
    fontWeight: "bold",
  },
  addBtn: {
    backgroundColor: "#FFD700",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  addText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
  },
});
