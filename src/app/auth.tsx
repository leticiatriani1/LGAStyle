import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ImageBackground,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// ✅ Importações do Firebase
import {
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const { width, height } = Dimensions.get("window");

// ✅ Função para aplicar máscara de data
const aplicarMascaraData = (valor: string) => {
  // Remove tudo que não é número
  const apenasNumeros = valor.replace(/\D/g, "");
  let mascarado = apenasNumeros;

  if (apenasNumeros.length > 2) {
    mascarado = `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2)}`;
  }
  if (apenasNumeros.length > 4) {
    mascarado = `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2, 4)}/${apenasNumeros.slice(4, 8)}`;
  }

  return mascarado;
};

// ✅ Função para converter texto em objeto Date
const converterParaData = (texto: string): Date | null => {
  const partes = texto.split("/");
  if (partes.length !== 3) return null;

  const dia = parseInt(partes[0], 10);
  const mes = parseInt(partes[1], 10) - 1; // mês começa em 0
  const ano = parseInt(partes[2], 10);

  if (
    !isNaN(dia) &&
    !isNaN(mes) &&
    !isNaN(ano) &&
    dia >= 1 &&
    dia <= 31 &&
    mes >= 0 &&
    mes <= 11 &&
    ano >= 1900 &&
    ano <= new Date().getFullYear()
  ) {
    const data = new Date(ano, mes, dia);
    // Verifica se a data é válida mesmo
    if (
      data.getDate() === dia &&
      data.getMonth() === mes &&
      data.getFullYear() === ano
    ) {
      return data;
    }
  }
  return null;
};

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [genero, setGenero] = useState("");
  const [dataNascimentoTexto, setDataNascimentoTexto] = useState("");
  const [dataNascimento, setDataNascimento] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);

  // ✅ Validação da senha
  const validarSenha = (senha: string) => {
    const temCaracterEspecial = /[@#$%&*!?+=.-]/.test(senha);
    const temLetraMinuscula = /[a-z]/.test(senha);
    const tamanhoValido = senha.length >= 7 && senha.length <= 15;

    return {
      valida: temCaracterEspecial && temLetraMinuscula && tamanhoValido,
      mensagem: `Regras da senha:
• Entre 7 e 15 caracteres
• Pelo menos 1 letra minúscula
• Pelo menos 1 caractere especial: @ # $ % & * ! ? + = . -`,
    };
  };

  // ✅ Função de Cadastro
  const handleCadastro = async () => {
    if (
      !nome.trim() ||
      !email.trim() ||
      !senha.trim() ||
      !genero ||
      !dataNascimentoTexto
    ) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios!");
      return;
    }

    const dataConvertida = converterParaData(dataNascimentoTexto);
    if (!dataConvertida) {
      Alert.alert("Atenção", "Digite uma data válida no formato: DD/MM/AAAA");
      return;
    }

    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexEmail.test(email.trim())) {
      Alert.alert("Atenção", "Digite um e-mail válido!");
      return;
    }

    const validacaoSenha = validarSenha(senha);
    if (!validacaoSenha.valida) {
      Alert.alert("Senha inválida", validacaoSenha.mensagem);
      return;
    }

    // Cálculo da idade
    const hoje = new Date();
    let idade = hoje.getFullYear() - dataConvertida.getFullYear();
    const mes = hoje.getMonth() - dataConvertida.getMonth();
    const dia = hoje.getDate() - dataConvertida.getDate();
    if (mes < 0 || (mes === 0 && dia < 0)) idade--;

    if (idade < 12 || idade > 120) {
      Alert.alert("Atenção", "Idade deve estar entre 12 e 120 anos!");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        senha,
      );
      const user = userCredential.user;

      await setDoc(doc(db, "usuarios", user.uid), {
        nome: nome.trim(),
        email: email.trim(),
        genero: genero,
        dataNascimento: dataConvertida.toISOString().split("T")[0],
        idade: idade,
        dataCadastro: new Date(),
      });

      Alert.alert("✅ Sucesso", "Cadastro realizado! Agora faça login.");
      setIsLogin(true);
      limparCampos();
    } catch (error: any) {
      console.log("Erro:", error);
      if (error.code === "auth/email-already-in-use") {
        Alert.alert("❌ Erro", "Este e-mail já está cadastrado!");
      } else if (error.code === "auth/invalid-email") {
        Alert.alert("❌ Erro", "E-mail inválido!");
      } else {
        Alert.alert("❌ Erro", "Não foi possível cadastrar. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Função de Login
  const handleLogin = async () => {
    if (!email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Preencha e-mail e senha!");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), senha);
      Alert.alert("✅ Bem-vindo!", "Login realizado com sucesso!");
      router.replace("/");
    } catch (error: any) {
      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        Alert.alert("❌ Erro", "E-mail ou senha incorretos!");
      } else {
        Alert.alert("❌ Erro", "Não foi possível entrar.");
      }
    } finally {
      setLoading(false);
    }
  };

  const limparCampos = () => {
    setNome("");
    setEmail("");
    setSenha("");
    setGenero("");
    setDataNascimentoTexto("");
    setDataNascimento(null);
  };

  // ✅ Recuperar senha
  const recuperarSenha = async () => {
    if (!email.trim()) {
      Alert.alert("Atenção", "Digite seu e-mail para recuperar a senha!");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert("✅ Sucesso", "Link de redefinição enviado para seu e-mail!");
    } catch (error) {
      Alert.alert("❌ Erro", "E-mail não encontrado ou inválido.");
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/lgasstyle.jpg")}
      style={styles.container}
      resizeMode="contain"
    >
      <View style={styles.overlay}>
        <Text style={styles.tituloPrincipal}>
          {isLogin ? "Acesse sua Conta" : "Crie sua Conta"}
        </Text>

        <View style={styles.form}>
          {!isLogin && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Nome completo"
                placeholderTextColor="#ccc"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                maxLength={80}
              />

              <Text style={styles.label}>Gênero</Text>
              <View style={styles.opcoesGenero}>
                {["Masculino", "Feminino", "Prefiro não dizer"].map((opcao) => (
                  <TouchableOpacity
                    key={opcao}
                    style={[
                      styles.opcaoBotao,
                      genero === opcao && styles.opcaoSelecionada,
                    ]}
                    onPress={() => setGenero(opcao)}
                  >
                    <Text
                      style={[
                        styles.opcaoTexto,
                        genero === opcao && styles.opcaoTextoSelecionada,
                      ]}
                    >
                      {opcao}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* ✅ CAMPO DE DATA COM MÁSCARA AUTOMÁTICA */}
              <Text style={styles.label}>Data de Nascimento</Text>
              <TextInput
                style={styles.input}
                placeholder="DD/MM/AAAA"
                placeholderTextColor="#666"
                keyboardType="numeric"
                maxLength={10}
                value={dataNascimentoTexto}
                onChangeText={(texto) => {
                  const mascarado = aplicarMascaraData(texto);
                  setDataNascimentoTexto(mascarado);
                  setDataNascimento(converterParaData(mascarado));
                }}
              />
            </>
          )}

          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor="#ccc"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            maxLength={100}
          />

          <TextInput
            style={styles.input}
            placeholder="Senha"
            placeholderTextColor="#ccc"
            secureTextEntry
            value={senha}
            onChangeText={setSenha}
            maxLength={15}
          />

          {!isLogin && (
            <Text style={styles.textoRegrasSenha}>
              Regras: 7 a 15 caracteres, com pelo menos 1 letra minúscula e 1
              caractere especial (@ # $ % & * ! ? + = . -)
            </Text>
          )}

          {isLogin && (
            <TouchableOpacity
              onPress={recuperarSenha}
              style={styles.esqueceuSenha}
            >
              <Text style={styles.textoEsqueceuSenha}>Esqueceu sua senha?</Text>
            </TouchableOpacity>
          )}

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#FFD700"
              style={{ marginVertical: 20 }}
            />
          ) : (
            <TouchableOpacity
              style={styles.botaoPrincipal}
              onPress={isLogin ? handleLogin : handleCadastro}
              activeOpacity={0.8}
            >
              <Text style={styles.textoBotaoPrincipal}>
                {isLogin ? "Entrar" : "Cadastrar"}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.trocarTela}
            onPress={() => {
              setIsLogin(!isLogin);
              limparCampos();
            }}
          >
            <Text style={styles.textoTrocarTela}>
              {isLogin
                ? "Não tem conta? Cadastre-se"
                : "Já tem conta? Faça login"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

// 🎨 ESTILOS ATUALIZADOS
const styles = StyleSheet.create({
  container: {
    width: width,
    height: height,
    backgroundColor: "#111",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  tituloPrincipal: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 35,
    textAlign: "center",
  },
  form: {
    width: "100%",
    maxWidth: width * 0.9,
  },
  // 🔽 AQUI ESTÁ A ALTERAÇÃO PRINCIPAL
  input: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    color: "#000000", // ← Agora é PRETO absoluto para o que for digitado
    padding: 14,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 15,
  },
  label: {
    color: "#ffffff",
    fontSize: 15,
    marginBottom: 8,
    marginLeft: 4,
  },
  opcoesGenero: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 15,
  },
  opcaoBotao: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  opcaoSelecionada: {
    backgroundColor: "#FFD700",
    borderColor: "#FFD700",
  },
  opcaoTexto: {
    color: "#ffffff",
    fontSize: 14,
  },
  opcaoTextoSelecionada: {
    color: "#111111",
    fontWeight: "bold",
  },
  textoRegrasSenha: {
    color: "#eeeeee",
    fontSize: 12,
    marginBottom: 20,
    lineHeight: 18,
    textAlign: "justify",
  },
  esqueceuSenha: {
    alignItems: "flex-end",
    marginBottom: 15,
  },
  textoEsqueceuSenha: {
    color: "#FFD700",
    fontSize: 13,
    textDecorationLine: "underline",
  },
  botaoPrincipal: {
    backgroundColor: "#FFD700",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  textoBotaoPrincipal: {
    color: "#111111",
    fontSize: 16,
    fontWeight: "bold",
  },
  trocarTela: {
    marginTop: 25,
    alignItems: "center",
  },
  textoTrocarTela: {
    color: "#ffffff",
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
