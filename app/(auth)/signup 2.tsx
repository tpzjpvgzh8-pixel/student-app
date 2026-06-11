import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!email || !password || !confirmPassword) { Alert.alert("エラー", "すべての項目を入力してください"); return; }
    if (password !== confirmPassword) { Alert.alert("エラー", "パスワードが一致しません"); return; }
    if (password.length < 6) { Alert.alert("エラー", "パスワードは6文字以上で入力してください"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) { Alert.alert("登録エラー", error.message); }
    else { Alert.alert("確認メール送信", "メールアドレスに確認メールを送信しました。"); }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.globe}>🌏</Text>
            <Text style={styles.title}>アカウント作成</Text>
            <Text style={styles.subtitle}>留学生活をサポートします</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>新規登録</Text>
            <Text style={styles.label}>メールアドレス</Text>
            <TextInput style={styles.input} placeholder="example@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <Text style={styles.label}>パスワード</Text>
            <TextInput style={styles.input} placeholder="6文字以上" value={password} onChangeText={setPassword} secureTextEntry />
            <Text style={styles.label}>パスワード（確認）</Text>
            <TextInput style={styles.input} placeholder="パスワードを再入力" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
            <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleSignup} disabled={loading}>
              <Text style={styles.btnText}>{loading ? "登録中..." : "アカウントを作成"}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>すでにアカウントをお持ちの方は</Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity><Text style={styles.link}>ログインはこちら</Text></TouchableOpacity>
            </Link>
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
