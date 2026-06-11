import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { Meal } from "@/lib/types";
import { C, glow } from "@/lib/theme";

type MCIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];
type MealType = "breakfast" | "lunch" | "dinner" | "snack";

const TYPES: { key: MealType; label: string; icon: MCIcon }[] = [
  { key: "breakfast", label: "MORNING", icon: "weather-sunset-up" },
  { key: "lunch",     label: "LUNCH",   icon: "white-balance-sunny" },
  { key: "dinner",    label: "DINNER",  icon: "weather-night" },
  { key: "snack",     label: "SNACK",   icon: "coffee-outline" },
];

const today = new Date().toISOString().split("T")[0];

export default function MealsScreen() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "", meal_type: "breakfast" as MealType });

  const todayMeals = meals.filter(m => m.date === today);
  const totalCalories = todayMeals.reduce((s, m) => s + m.calories, 0);
  const totalProtein  = todayMeals.reduce((s, m) => s + m.protein,  0);
  const totalCarbs    = todayMeals.reduce((s, m) => s + m.carbs,    0);
  const totalFat      = todayMeals.reduce((s, m) => s + m.fat,      0);

  const fetchMeals = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("meals").select("*").eq("user_id", user.id).eq("date", today).order("created_at", { ascending: false });
    if (data) setMeals(data);
  }, []);

  useEffect(() => { fetchMeals(); }, [fetchMeals]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchMeals(); setRefreshing(false); }, [fetchMeals]);

  async function handleAdd() {
    if (!form.name) { Alert.alert("エラー", "食事名を入力してください"); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("meals").insert({ user_id: user.id, name: form.name, calories: Number(form.calories) || 0, protein: Number(form.protein) || 0, carbs: Number(form.carbs) || 0, fat: Number(form.fat) || 0, meal_type: form.meal_type, date: today });
    setLoading(false);
    if (error) Alert.alert("エラー", error.message);
    else { setShowModal(false); setForm({ name: "", calories: "", protein: "", carbs: "", fat: "", meal_type: "breakfast" }); fetchMeals(); }
  }

  async function handleDelete(id: string) {
    Alert.alert("削除", "削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      { text: "削除", style: "destructive", onPress: async () => { await supabase.from("meals").delete().eq("id", id); fetchMeals(); } }
    ]);
  }

  const NutBar = ({ label, value, max, color }: { label: string; value: number; max: number; color: string }) => (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 1.5 }}>{label}</Text>
        <Text style={{ fontSize: 12, fontWeight: "800", color, fontVariant: ["tabular-nums"] }}>{value.toFixed(1)}g</Text>
      </View>
      <View style={{ backgroundColor: C.muted, borderRadius: 3, height: 3 }}>
        <View style={{ height: 3, borderRadius: 3, backgroundColor: color, width: `${Math.min((value / max) * 100, 100)}%` as any }} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={S.safe}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.yellow} />} showsVerticalScrollIndicator={false}>

        <View style={S.header}>
          <View>
            <Text style={S.eyebrow}>NUTRITION</Text>
            <Text style={S.headerTitle}>食事管理</Text>
          </View>
          <TouchableOpacity style={[S.addBtn, glow(C.yellow, 10, 0.5)]} onPress={() => setShowModal(true)}>
            <MaterialCommunityIcons name="plus" size={22} color={C.bg} />
          </TouchableOpacity>
        </View>

        <View style={[S.heroCard, glow(C.yellow, 16, 0.15)]}>
          <View style={[S.accentLine, { backgroundColor: C.yellow }]} />
          <Text style={S.heroLabel}>TODAY'S INTAKE</Text>
          <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 20 }}>
            <Text style={S.heroCalories}>{totalCalories}</Text>
            <Text style={S.heroUnit}>  kcal</Text>
          </View>
          <NutBar label="PROTEIN" value={totalProtein} max={60}  color={C.green}  />
          <NutBar label="CARBS"   value={totalCarbs}   max={300} color={C.yellow} />
          <NutBar label="FAT"     value={totalFat}     max={65}  color={C.pink}   />
        </View>

        {TYPES.map(type => {
          const list = todayMeals.filter(m => m.meal_type === type.key);
          const kcal = list.reduce((s, m) => s + m.calories, 0);
          return (
            <View key={type.key} style={S.section}>
              <View style={S.mealHeader}>
                <MaterialCommunityIcons name={type.icon} size={16} color={C.gray} style={{ marginRight: 8 }} />
                <Text style={S.mealTypeLabel}>{type.label}</Text>
                {kcal > 0 && <Text style={S.mealKcal}>{kcal} kcal</Text>}
              </View>
              {list.length === 0 ? (
                <Text style={S.noRecord}>— 記録なし</Text>
              ) : list.map(m => (
                <View key={m.id} style={S.mealRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={S.mealName}>{m.name}</Text>
                    <Text style={S.mealMacros}>P {m.protein}g  ·  C {m.carbs}g  ·  F {m.fat}g</Text>
                  </View>
                  <Text style={S.mealCal}>{m.calories} kcal</Text>
                  <TouchableOpacity style={{ marginLeft: 14 }} onPress={() => handleDelete(m.id)}>
                    <MaterialCommunityIcons name="trash-can-outline" size={15} color={C.muted} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          );
        })}
        <View style={{ height: 36 }} />
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <View style={S.sheet}>
            <View style={S.sheetBox}>
              <View style={S.sheetHandle} />
              <Text style={S.sheetTitle}>食事を記録</Text>
              <Text style={S.inputLabel}>食事名</Text>
              <TextInput style={S.input} placeholder="例: チキンライス" placeholderTextColor={C.muted} value={form.name} onChangeText={v => setForm({ ...form, name: v })} />
              <Text style={S.inputLabel}>食事の種類</Text>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 18 }}>
                {TYPES.map(t => (
                  <TouchableOpacity key={t.key} style={[S.typeChip, form.meal_type === t.key && { borderColor: C.yellow, backgroundColor: C.yellow + "18" }]} onPress={() => setForm({ ...form, meal_type: t.key })}>
                    <MaterialCommunityIcons name={t.icon} size={18} color={form.meal_type === t.key ? C.yellow : C.gray} />
                    <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.8, color: form.meal_type === t.key ? C.yellow : C.gray, marginTop: 4 }}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                {[{ key: "calories", label: "CALORIES (kcal)" }, { key: "protein", label: "PROTEIN (g)" }].map(f => (
                  <View key={f.key} style={{ flex: 1 }}>
                    <Text style={S.inputLabel}>{f.label}</Text>
                    <TextInput style={S.input} placeholder="0" placeholderTextColor={C.muted} value={(form as any)[f.key]} onChangeText={v => setForm({ ...form, [f.key]: v })} keyboardType="numeric" />
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                {[{ key: "carbs", label: "CARBS (g)" }, { key: "fat", label: "FAT (g)" }].map(f => (
                  <View key={f.key} style={{ flex: 1 }}>
                    <Text style={S.inputLabel}>{f.label}</Text>
                    <TextInput style={S.input} placeholder="0" placeholderTextColor={C.muted} value={(form as any)[f.key]} onChangeText={v => setForm({ ...form, [f.key]: v })} keyboardType="numeric" />
                  </View>
                ))}
              </View>
              <View style={S.sheetBtns}>
                <TouchableOpacity style={S.cancelBtn} onPress={() => setShowModal(false)}><Text style={S.cancelText}>CANCEL</Text></TouchableOpacity>
                <TouchableOpacity style={[S.primaryBtn, { backgroundColor: C.yellow }, glow(C.yellow, 8, 0.4), loading && { opacity: 0.5 }]} onPress={handleAdd} disabled={loading}>
                  <Text style={S.primaryText}>{loading ? "..." : "LOG"}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10 },
  eyebrow: { fontSize: 10, fontWeight: "700", color: C.yellow, letterSpacing: 3, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: C.white, letterSpacing: -0.5 },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.yellow, alignItems: "center", justifyContent: "center" },
  heroCard: { marginHorizontal: 24, marginTop: 16, backgroundColor: C.card, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: C.border, overflow: "hidden" },
  accentLine: { position: "absolute", top: 0, left: 0, right: 0, height: 2 },
  heroLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5, marginBottom: 6 },
  heroCalories: { fontSize: 48, fontWeight: "900", color: C.yellow, letterSpacing: -2, fontVariant: ["tabular-nums"] },
  heroUnit: { fontSize: 16, fontWeight: "600", color: C.gray, marginBottom: 8 },
  section: { marginHorizontal: 24, marginTop: 24 },
  mealHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  mealTypeLabel: { fontSize: 11, fontWeight: "800", color: C.white, letterSpacing: 1.5 },
  mealKcal: { fontSize: 11, fontWeight: "700", color: C.yellow, marginLeft: 10, letterSpacing: 0.5 },
  noRecord: { fontSize: 12, color: C.muted, marginBottom: 4, paddingLeft: 2, letterSpacing: 0.5 },
  mealRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  mealName: { fontSize: 14, fontWeight: "600", color: C.white, letterSpacing: 0.2 },
  mealMacros: { fontSize: 11, color: C.gray, marginTop: 2, letterSpacing: 0.5 },
  mealCal: { fontSize: 13, fontWeight: "800", color: C.yellow, fontVariant: ["tabular-nums"] },
  sheet: { flex: 1, justifyContent: "flex-end", backgroundColor: C.overlay },
  sheetBox: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, borderTopWidth: 1, borderColor: C.border },
  sheetHandle: { width: 40, height: 4, backgroundColor: C.muted, borderRadius: 2, alignSelf: "center", marginBottom: 24 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: C.white, letterSpacing: -0.3, marginBottom: 22 },
  inputLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, backgroundColor: C.card2, marginBottom: 18, color: C.white },
  typeChip: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 14, backgroundColor: C.card2, borderWidth: 1, borderColor: C.border },
  sheetBtns: { flexDirection: "row", gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, backgroundColor: C.card2, borderRadius: 14, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: C.border },
  cancelText: { fontSize: 13, fontWeight: "700", color: C.gray, letterSpacing: 1.5 },
  primaryBtn: { flex: 1, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  primaryText: { fontSize: 13, fontWeight: "800", color: C.bg, letterSpacing: 1.5 },
});
