import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) { Alert.alert("エラー", "メールアドレスとパスワードを入力してください"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert("ログインエラー", error.message);
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.globe}>🌏</Text>
            <Text style={styles.title}>留学生サポート</Text>
            <Text style={styles.subtitle}>International Student App</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>ログイン</Text>
            <Text style={styles.label}>メールアドレス</Text>
            <TextInput style={styles.input} placeholder="example@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <Text style={styles.label}>パスワード</Text>
            <TextInput style={styles.input} placeholder="パスワードを入力" value={password} onChangeText={setPassword} secureTextEntry />
            <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleLogin} disabled={loading}>
              <Text style={styles.btnText}>{loading ? "ログイン中..." : "ログイン"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#F8FAFC" },
  scroll: { flexGrow: 1 },
  container: { flex: 1, paddingHorizontal: 24, justifyContent: "center" },
  header: { alignItems: "center", marginBottom: 40 },
  globe: { fontSize: 48, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: "bold", color: "#1F2937" },
  subtitle: { fontSize: 13, color: "#6B7280", marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 24, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardTitle: { fontSize: 20, fontWeight: "bold", color: "#1F2937", marginBottom: 20 },
  label: { fontSize: 13, fontWeight: "600", color: "#4B5563", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, backgroundColor: "#F9FAFB", marginBottom: 16, color: "#1F2937" },
  btn: { backgroundColor: "#4F46E5", borderRadius: 12, paddingVertical: 16, alignItems: "center" },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  footer: { marginTop: 24, alignItems: "center" },
  footerText: { color: "#6B7280" },
  link: { color: "#4F46E5", fontWeight: "bold", fontSize: 16, marginTop: 8 },
});
