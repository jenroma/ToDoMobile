import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function LoginScreen({ navigation }) {
  const [name, setName] = useState("");

  const handleLogin = () => {
    if (!name.trim()) return;
    navigation.replace("Home", { userId: name.trim() });
  };

  return (
    <View style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kav}
      >
        <View style={styles.bg}>
          <View style={styles.card}>
            <Text style={styles.iconEmoji}>memo</Text>
            <Text style={styles.title}>TodoMobile</Text>
            <Text style={styles.sub}>your personal task companion</Text>
            <Text style={styles.label}>Your name or nickname</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="e.g. Bella, Kaye, Sofie..."
                placeholderTextColor="#b07088"
                value={name}
                onChangeText={setName}
                onSubmitEditing={handleLogin}
                maxLength={24}
                autoFocus
                returnKeyType="done"
              />
            </View>
            <TouchableOpacity
              style={[styles.btn, !name.trim() && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={!name.trim()}
              activeOpacity={0.85}
            >
              <Text style={styles.btnText}>Let's start!</Text>
            </TouchableOpacity>
            <Text style={styles.footer}>
              No account needed — just your name
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fce4ec" },
  kav: { flex: 1 },
  bg: {
    flex: 1,
    backgroundColor: "#fdf0f5",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 28,
    padding: 32,
    width: "100%",
    shadowColor: "#d4688a",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#f0c4d4",
    alignItems: "center",
  },
  iconEmoji: {
    fontSize: 52,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#5a2d3e",
    marginBottom: 4,
  },
  sub: {
    fontSize: 13,
    color: "#b07088",
    fontStyle: "italic",
    marginBottom: 28,
    textAlign: "center",
  },
  label: {
    alignSelf: "flex-start",
    fontSize: 11,
    fontWeight: "700",
    color: "#8b4a60",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff5f8",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#f0c4d4",
    paddingHorizontal: 12,
    marginBottom: 20,
    width: "100%",
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 15,
    color: "#5a2d3e",
    fontStyle: "italic",
  },
  btn: {
    width: "100%",
    paddingVertical: 15,
    backgroundColor: "#d4688a",
    borderRadius: 14,
    alignItems: "center",
    elevation: 5,
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
  footer: {
    marginTop: 16,
    fontSize: 12,
    color: "#b07088",
    textAlign: "center",
  },
});
