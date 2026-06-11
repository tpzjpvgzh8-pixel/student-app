import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "@/lib/supabase";
import { Expense, Category } from "@/lib/types";
import { C, glow } from "@/lib/theme";

type MCIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const CATS: { key: Category; label: string; icon: MCIcon; color: string }[] = [
  { key: "food",          label: "FOOD",    icon: "food-fork-drink",              color: C.yellow },
  { key: "transport",     label: "TRANSIT", icon: "train-car",                    color: C.cyan   },
  { key: "entertainment", label: "FUN",     icon: "movie-open-outline",           color: C.purple },
  { key: "study",         label: "STUDY",   icon: "book-open-outline",            color: C.cyan   },
  { key: "health",        label: "HEALTH",  icon: "medical-bag",                  color: C.pink   },
  { key: "other",         label: "OTHER",   icon: "dots-horizontal-circle-outline", color: C.gray },
];

const CURRENCIES = [
  { code: "JPY", symbol: "¥",   label: "日本円" },
  { code: "USD", symbol: "$",   label: "米ドル" },
  { code: "EUR", symbol: "€",   label: "ユーロ" },
  { code: "GBP", symbol: "£",   label: "英ポンド" },
  { code: "AUD", symbol: "A$",  label: "豪ドル" },
  { code: "CAD", symbol: "C$",  label: "カナダドル" },
  { code: "KRW", symbol: "₩",   label: "韓国ウォン" },
  { code: "CNY", symbol: "CN¥", label: "中国元" },
  { code: "SGD", symbol: "S$",  label: "シンガポールドル" },
  { code: "THB", symbol: "฿",   label: "タイバーツ" },
  { code: "PHP", symbol: "₱",   label: "フィリピンペソ" },
  { code: "MYR", symbol: "RM",  label: "マレーシアリンギット" },
  { code: "IDR", symbol: "Rp",  label: "インドネシアルピア" },
  { code: "VND", symbol: "₫",   label: "ベトナムドン" },
];

const today = new Date().toISOString().split("T")[0];
const thisMonth = today.slice(0, 7);

export default function MoneyScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [form, setForm] = useState({ amount: "", category: "food" as Category, note: "" });
  const [budgetInput, setBudgetInput] = useState("");

  const monthlyTotal = expenses.filter(e => e.date.startsWith(thisMonth)).reduce((s, e) => s + e.amount, 0);
  const overBudget = monthlyBudget > 0 && monthlyTotal > monthlyBudget;
  const budgetPercent = monthlyBudget > 0 ? Math.min((monthlyTotal / monthlyBudget) * 100, 100) : 0;
  const fmt = (n: number) => `${currency.symbol}${n.toLocaleString()}`;

  useEffect(() => {
    AsyncStorage.getItem("selectedCurrency").then(saved => {
      if (saved) { const found = CURRENCIES.find(c => c.code === saved); if (found) setCurrency(found); }
    });
  }, []);

  async function handleSelectCurrency(c: typeof CURRENCIES[0]) {
    setCurrency(c); await AsyncStorage.setItem("selectedCurrency", c.code); setShowCurrencyModal(false);
  }

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [expRes, budRes] = await Promise.all([
      supabase.from("expenses").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(50),
      supabase.from("budgets").select("*").eq("user_id", user.id).single(),
    ]);
    if (expRes.data) setExpenses(expRes.data);
    if (budRes.data) setMonthlyBudget(budRes.data.monthly_limit);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchData(); setRefreshing(false); }, [fetchData]);

  async function handleAdd() {
    if (!form.amount || isNaN(Number(form.amount))) { Alert.alert("エラー", "金額を入力してください"); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("expenses").insert({ user_id: user.id, amount: Number(form.amount), currency: currency.code, category: form.category, note: form.note, date: today });
    setLoading(false);
    if (error) Alert.alert("エラー", error.message);
    else { setShowModal(false); setForm({ amount: "", category: "food", note: "" }); fetchData(); }
  }

  async function handleDelete(id: string) {
    Alert.alert("削除", "削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      { text: "削除", style: "destructive", onPress: async () => { await supabase.from("expenses").delete().eq("id", id); fetchData(); } }
    ]);
  }

  async function handleSaveBudget() {
    if (!budgetInput || isNaN(Number(budgetInput))) { Alert.alert("エラー", "金額を入力してください"); return; }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("budgets").upsert({ user_id: user.id, monthly_limit: Number(budgetInput), currency: currency.code }, { onConflict: "user_id" });
    setMonthlyBudget(Number(budgetInput)); setShowBudgetModal(false); setBudgetInput("");
  }

  return (
    <SafeAreaView style={S.safe}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.green} />} showsVerticalScrollIndicator={false}>

        <View style={S.header}>
          <View>
            <Text style={S.eyebrow}>FINANCE</Text>
            <Text style={S.headerTitle}>お金の管理</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TouchableOpacity style={S.currencyBtn} onPress={() => setShowCurrencyModal(true)}>
              <Text style={S.currencyBtnText}>{currency.symbol} {currency.code}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[S.addBtn, glow(C.green, 10, 0.5)]} onPress={() => setShowModal(true)}>
              <MaterialCommunityIcons name="plus" size={22} color={C.bg} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[S.heroCard, glow(C.green, 16, 0.2)]}>
          <View style={S.heroAccentLine} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <View>
              <Text style={S.heroLabel}>今月の支出</Text>
              <Text style={[S.heroAmount, overBudget && { color: C.pink }]}>{fmt(monthlyTotal)}</Text>
            </View>
            <TouchableOpacity style={S.budgetSetBtn} onPress={() => { setBudgetInput(String(monthlyBudget)); setShowBudgetModal(true); }}>
              <Text style={S.budgetSetText}>予算設定</Text>
            </TouchableOpacity>
          </View>
          {monthlyBudget > 0 && (
            <View style={{ marginTop: 20 }}>
              <View style={S.progressTrack}>
                <View style={[S.progressBar, { width: `${budgetPercent}%` as any, backgroundColor: overBudget ? C.pink : C.green }]} />
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
                <Text style={S.progressLabel}>{overBudget ? "予算超過" : `${Math.round(budgetPercent)}% 使用`}</Text>
                <Text style={S.progressLabel}>予算 {fmt(monthlyBudget)}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={S.section}>
          <Text style={S.sectionLabel}>CATEGORY — 今月</Text>
          <View style={S.catGrid}>
            {CATS.map(c => {
              const total = expenses.filter(e => e.date.startsWith(thisMonth) && e.category === c.key).reduce((s, e) => s + e.amount, 0);
              return (
                <View key={c.key} style={[S.catCard, { borderTopColor: c.color }]}>
                  <MaterialCommunityIcons name={c.icon} size={22} color={c.color} />
                  <Text style={[S.catLabel, { color: c.color }]}>{c.label}</Text>
                  <Text style={S.catAmount}>{fmt(total)}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={[S.section, { marginBottom: 36 }]}>
          <Text style={S.sectionLabel}>RECENT TRANSACTIONS</Text>
          {expenses.length === 0 ? (
            <View style={S.emptyState}>
              <MaterialCommunityIcons name="cash-remove" size={40} color={C.muted} />
              <Text style={S.emptyText}>支出を記録しましょう</Text>
            </View>
          ) : expenses.slice(0, 20).map(e => {
            const c = CATS.find(c => c.key === e.category);
            return (
              <View key={e.id} style={S.txRow}>
                <View style={[S.txIconBox, { backgroundColor: (c?.color ?? C.gray) + "18" }]}>
                  <MaterialCommunityIcons name={c?.icon ?? "cash"} size={16} color={c?.color ?? C.gray} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={S.txTitle}>{e.note || c?.label}</Text>
                  <Text style={S.txMeta}>{e.date} · {e.currency}</Text>
                </View>
                <Text style={[S.txAmount, { color: c?.color ?? C.green }]}>{fmt(e.amount)}</Text>
                <TouchableOpacity style={{ marginLeft: 14 }} onPress={() => handleDelete(e.id)}>
                  <MaterialCommunityIcons name="trash-can-outline" size={16} color={C.muted} />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <View style={S.sheet}>
            <View style={S.sheetBox}>
              <View style={S.sheetHandle} />
              <Text style={S.sheetTitle}>支出を追加</Text>
              <Text style={S.inputLabel}>金額 ({currency.code})</Text>
              <TextInput style={S.input} placeholder="0" placeholderTextColor={C.muted} value={form.amount} onChangeText={v => setForm({ ...form, amount: v })} keyboardType="numeric" />
              <Text style={S.inputLabel}>カテゴリ</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
                {CATS.map(c => (
                  <TouchableOpacity key={c.key} style={[S.chip, form.category === c.key && { borderColor: c.color, backgroundColor: c.color + "18" }]} onPress={() => setForm({ ...form, category: c.key })}>
                    <MaterialCommunityIcons name={c.icon} size={14} color={form.category === c.key ? c.color : C.gray} style={{ marginRight: 5 }} />
                    <Text style={{ fontSize: 12, color: form.category === c.key ? c.color : C.gray, fontWeight: "700" }}>{c.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={S.inputLabel}>メモ（任意）</Text>
              <TextInput style={S.input} placeholder="例: ランチ代" placeholderTextColor={C.muted} value={form.note} onChangeText={v => setForm({ ...form, note: v })} />
              <View style={S.sheetBtns}>
                <TouchableOpacity style={S.cancelBtn} onPress={() => setShowModal(false)}><Text style={S.cancelText}>CANCEL</Text></TouchableOpacity>
                <TouchableOpacity style={[S.primaryBtn, glow(C.green, 8, 0.4), loading && { opacity: 0.5 }]} onPress={handleAdd} disabled={loading}>
                  <Text style={S.primaryText}>{loading ? "..." : "ADD"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={showBudgetModal} transparent animationType="slide">
        <View style={S.sheet}>
          <View style={S.sheetBox}>
            <View style={S.sheetHandle} />
            <Text style={S.sheetTitle}>月間予算を設定</Text>
            <Text style={S.inputLabel}>金額 ({currency.code})</Text>
            <TextInput style={S.input} placeholder="例: 50000" placeholderTextColor={C.muted} value={budgetInput} onChangeText={setBudgetInput} keyboardType="numeric" />
            <View style={S.sheetBtns}>
              <TouchableOpacity style={S.cancelBtn} onPress={() => setShowBudgetModal(false)}><Text style={S.cancelText}>CANCEL</Text></TouchableOpacity>
              <TouchableOpacity style={[S.primaryBtn, glow(C.green, 8, 0.4)]} onPress={handleSaveBudget}><Text style={S.primaryText}>SAVE</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showCurrencyModal} transparent animationType="slide">
        <View style={S.sheet}>
          <View style={S.sheetBox}>
            <View style={S.sheetHandle} />
            <Text style={S.sheetTitle}>通貨を選択</Text>
            <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
              {CURRENCIES.map(c => (
                <TouchableOpacity key={c.code} style={[S.currencyRow, currency.code === c.code && { borderColor: C.green + "88" }]} onPress={() => handleSelectCurrency(c)}>
                  <Text style={[S.currencySymbol, { color: currency.code === c.code ? C.green : C.white }]}>{c.symbol}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[S.currencyCode, { color: currency.code === c.code ? C.green : C.white }]}>{c.code}</Text>
                    <Text style={S.currencyName}>{c.label}</Text>
                  </View>
                  {currency.code === c.code && <MaterialCommunityIcons name="check" size={18} color={C.green} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={[S.cancelBtn, { marginTop: 12 }]} onPress={() => setShowCurrencyModal(false)}>
              <Text style={S.cancelText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10 },
  eyebrow: { fontSize: 10, fontWeight: "700", color: C.green, letterSpacing: 3, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: C.white, letterSpacing: -0.5 },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.green, alignItems: "center", justifyContent: "center" },
  currencyBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 22, borderWidth: 1, borderColor: C.green + "55", backgroundColor: C.green + "10" },
  currencyBtnText: { fontSize: 12, fontWeight: "800", color: C.green, letterSpacing: 1 },
  heroCard: { marginHorizontal: 24, marginTop: 16, backgroundColor: C.card, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: C.border, overflow: "hidden" },
  heroAccentLine: { position: "absolute", top: 0, left: 0, right: 0, height: 2, backgroundColor: C.green },
  heroLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 },
  heroAmount: { fontSize: 44, fontWeight: "900", color: C.green, letterSpacing: -1, fontVariant: ["tabular-nums"] },
  budgetSetBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16, borderWidth: 1, borderColor: C.border },
  budgetSetText: { fontSize: 11, fontWeight: "700", color: C.gray, letterSpacing: 0.5 },
  progressTrack: { height: 4, backgroundColor: C.muted, borderRadius: 2, overflow: "hidden" },
  progressBar: { height: 4, borderRadius: 2 },
  progressLabel: { fontSize: 11, color: C.gray, letterSpacing: 0.3 },
  section: { marginHorizontal: 24, marginTop: 28 },
  sectionLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5, marginBottom: 14 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, alignItems: "center", width: "30%", borderTopWidth: 2, borderWidth: 1, borderColor: C.border },
  catLabel: { fontSize: 9, fontWeight: "800", letterSpacing: 1.2, marginTop: 7, marginBottom: 3 },
  catAmount: { fontSize: 12, fontWeight: "700", color: C.white, fontVariant: ["tabular-nums"] },
  emptyState: { alignItems: "center", paddingVertical: 48 },
  emptyText: { color: C.muted, fontSize: 13, marginTop: 10, letterSpacing: 0.5 },
  txRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  txIconBox: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  txTitle: { fontSize: 14, fontWeight: "600", color: C.white, letterSpacing: 0.2 },
  txMeta: { fontSize: 11, color: C.gray, marginTop: 2, letterSpacing: 0.3 },
  txAmount: { fontSize: 15, fontWeight: "800", letterSpacing: -0.3, fontVariant: ["tabular-nums"] },
  sheet: { flex: 1, justifyContent: "flex-end", backgroundColor: C.overlay },
  sheetBox: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, borderTopWidth: 1, borderColor: C.border },
  sheetHandle: { width: 40, height: 4, backgroundColor: C.muted, borderRadius: 2, alignSelf: "center", marginBottom: 24 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: C.white, letterSpacing: -0.3, marginBottom: 22 },
  inputLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, backgroundColor: C.card2, marginBottom: 18, color: C.white },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 22, backgroundColor: C.card2, borderWidth: 1, borderColor: C.border, flexDirection: "row", alignItems: "center" },
  sheetBtns: { flexDirection: "row", gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, backgroundColor: C.card2, borderRadius: 14, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: C.border },
  cancelText: { fontSize: 13, fontWeight: "700", color: C.gray, letterSpacing: 1.5 },
  primaryBtn: { flex: 1, backgroundColor: C.green, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  primaryText: { fontSize: 13, fontWeight: "800", color: C.bg, letterSpacing: 1.5 },
  currencyRow: { flexDirection: "row", alignItems: "center", paddingVertical: 13, paddingHorizontal: 10, borderRadius: 12, marginBottom: 4, borderWidth: 1, borderColor: "transparent" },
  currencySymbol: { fontSize: 18, fontWeight: "800", width: 44, letterSpacing: -0.5 },
  currencyCode: { fontSize: 14, fontWeight: "700", letterSpacing: 1 },
  currencyName: { fontSize: 11, color: C.gray, marginTop: 1, letterSpacing: 0.3 },
});
