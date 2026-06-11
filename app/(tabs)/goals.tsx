import { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { Goal } from "@/lib/types";
import { C, glow } from "@/lib/theme";

type MCIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];
type GoalCategory = Goal["category"];

const CATS: { key: GoalCategory; label: string; icon: MCIcon; color: string }[] = [
  { key: "money",   label: "MONEY",   icon: "cash-multiple",          color: C.green  },
  { key: "study",   label: "STUDY",   icon: "book-open-variant",      color: C.cyan   },
  { key: "health",  label: "HEALTH",  icon: "run-fast",               color: C.yellow },
  { key: "english", label: "ENGLISH", icon: "chat-processing-outline", color: C.purple },
  { key: "other",   label: "OTHER",   icon: "star-outline",           color: C.orange },
];

export default function GoalsScreen() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);
  const [filterCat, setFilterCat] = useState<GoalCategory | "all">("all");
  const [form, setForm] = useState({ title: "", description: "", category: "study" as GoalCategory, target_date: "", progress: "0" });

  const active = goals.filter(g => !g.is_completed);
  const done = goals.filter(g => g.is_completed);
  const filtered = filterCat === "all" ? active : active.filter(g => g.category === filterCat);

  const fetchGoals = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("goals").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (data) setGoals(data);
  }, []);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchGoals(); setRefreshing(false); }, [fetchGoals]);

  function openAdd() { setEditGoal(null); setForm({ title: "", description: "", category: "study", target_date: "", progress: "0" }); setShowModal(true); }
  function openEdit(g: Goal) { setEditGoal(g); setForm({ title: g.title, description: g.description, category: g.category, target_date: g.target_date || "", progress: String(g.progress) }); setShowModal(true); }

  async function handleSave() {
    if (!form.title) { Alert.alert("エラー", "目標タイトルを入力してください"); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const payload = { user_id: user.id, title: form.title, description: form.description, category: form.category, target_date: form.target_date || null, is_completed: false, progress: Math.min(100, Math.max(0, Number(form.progress) || 0)) };
    let error;
    if (editGoal) ({ error } = await supabase.from("goals").update(payload).eq("id", editGoal.id));
    else ({ error } = await supabase.from("goals").insert(payload));
    setLoading(false);
    if (error) Alert.alert("エラー", error.message);
    else { setShowModal(false); fetchGoals(); }
  }

  async function toggleDone(g: Goal) { await supabase.from("goals").update({ is_completed: !g.is_completed, progress: g.is_completed ? g.progress : 100 }).eq("id", g.id); fetchGoals(); }
  async function handleDelete(id: string) {
    Alert.alert("削除", "削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      { text: "削除", style: "destructive", onPress: async () => { await supabase.from("goals").delete().eq("id", id); fetchGoals(); } }
    ]);
  }

  const GoalCard = ({ g }: { g: Goal }) => {
    const c = CATS.find(c => c.key === g.category)!;
    return (
      <View style={[S.goalCard, glow(c.color, 8, 0.08)]}>
        <View style={[S.goalAccent, { backgroundColor: c.color }]} />
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={[S.goalIconBox, { backgroundColor: c.color + "18" }]}>
            <MaterialCommunityIcons name={c.icon} size={18} color={c.color} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <Text style={S.goalTitle} numberOfLines={1}>{g.title}</Text>
              <View style={{ flexDirection: "row", gap: 12, marginLeft: 8 }}>
                <TouchableOpacity onPress={() => openEdit(g)}><MaterialCommunityIcons name="pencil-outline" size={16} color={C.gray} /></TouchableOpacity>
                <TouchableOpacity onPress={() => toggleDone(g)}><MaterialCommunityIcons name="check-circle-outline" size={16} color={C.green} /></TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(g.id)}><MaterialCommunityIcons name="trash-can-outline" size={16} color={C.muted} /></TouchableOpacity>
              </View>
            </View>
            {g.description ? <Text style={S.goalDesc}>{g.description}</Text> : null}
            {g.target_date ? <Text style={S.goalDate}>TARGET  {g.target_date}</Text> : null}
            <View style={{ marginTop: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
                <Text style={S.progressLabel}>PROGRESS</Text>
                <Text style={[S.progressPct, { color: c.color }]}>{g.progress}%</Text>
              </View>
              <View style={{ backgroundColor: C.muted, borderRadius: 2, height: 3 }}>
                <View style={[{ height: 3, borderRadius: 2, backgroundColor: c.color, width: `${g.progress}%` as any }, g.progress > 0 ? glow(c.color, 4, 0.5) : {}]} />
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const statsData = [
    { label: "ACTIVE", val: active.length, color: C.orange },
    { label: "DONE",   val: done.length,   color: C.green  },
    { label: "RATE",   val: `${goals.length > 0 ? Math.round((done.length / goals.length) * 100) : 0}%`, color: C.cyan },
  ];

  return (
    <SafeAreaView style={S.safe}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.orange} />} showsVerticalScrollIndicator={false}>

        <View style={S.header}>
          <View>
            <Text style={S.eyebrow}>ACHIEVEMENT</Text>
            <Text style={S.headerTitle}>目標管理</Text>
          </View>
          <TouchableOpacity style={[S.addBtn, glow(C.orange, 10, 0.5)]} onPress={openAdd}>
            <MaterialCommunityIcons name="plus" size={22} color={C.bg} />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", gap: 12, marginHorizontal: 24, marginTop: 16 }}>
          {statsData.map(s => (
            <View key={s.label} style={[S.statCard, glow(s.color, 8, 0.1)]}>
              <Text style={S.statLabel}>{s.label}</Text>
              <Text style={[S.statValue, { color: s.color }]}>{s.val}</Text>
            </View>
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 18 }} contentContainerStyle={{ paddingHorizontal: 24, gap: 8, alignItems: "center" }}>
          <TouchableOpacity style={[S.catPill, filterCat === "all" && { backgroundColor: C.orange, borderColor: C.orange }]} onPress={() => setFilterCat("all")}>
            <Text style={[S.catPillText, filterCat === "all" && { color: C.bg }]}>ALL</Text>
          </TouchableOpacity>
          {CATS.map(c => (
            <TouchableOpacity key={c.key} style={[S.catPill, filterCat === c.key && { backgroundColor: c.color, borderColor: c.color }]} onPress={() => setFilterCat(filterCat === c.key ? "all" : c.key)}>
              <MaterialCommunityIcons name={c.icon} size={12} color={filterCat === c.key ? C.bg : C.gray} style={{ marginRight: 5 }} />
              <Text style={[S.catPillText, filterCat === c.key && { color: C.bg }]}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={S.section}>
          <Text style={S.sectionLabel}>ACTIVE GOALS</Text>
          {filtered.length === 0 ? (
            <View style={S.emptyState}>
              <MaterialCommunityIcons name="flag-outline" size={40} color={C.muted} />
              <Text style={S.emptyText}>目標を設定しましょう</Text>
            </View>
          ) : filtered.map(g => <GoalCard key={g.id} g={g} />)}
        </View>

        {done.length > 0 && (
          <View style={[S.section, { marginBottom: 36 }]}>
            <Text style={S.sectionLabel}>COMPLETED</Text>
            {done.map(g => (
              <View key={g.id} style={S.doneRow}>
                <MaterialCommunityIcons name="check-circle" size={16} color={C.green} style={{ marginRight: 10 }} />
                <Text style={{ fontSize: 14, color: C.muted, flex: 1, textDecorationLine: "line-through", letterSpacing: 0.2 }}>{g.title}</Text>
                <TouchableOpacity onPress={() => toggleDone(g)}>
                  <MaterialCommunityIcons name="arrow-u-left-top" size={16} color={C.muted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <View style={S.sheet}>
            <ScrollView>
              <View style={S.sheetBox}>
                <View style={S.sheetHandle} />
                <Text style={S.sheetTitle}>{editGoal ? "目標を編集" : "目標を追加"}</Text>
                <Text style={S.inputLabel}>TITLE</Text>
                <TextInput style={S.input} placeholder="例: TOEIC 700点を取る" placeholderTextColor={C.muted} value={form.title} onChangeText={v => setForm({ ...form, title: v })} />
                <Text style={S.inputLabel}>CATEGORY</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
                  {CATS.map(c => (
                    <TouchableOpacity key={c.key} style={[S.catChip, form.category === c.key && { borderColor: c.color, backgroundColor: c.color + "18" }]} onPress={() => setForm({ ...form, category: c.key })}>
                      <MaterialCommunityIcons name={c.icon} size={13} color={form.category === c.key ? c.color : C.gray} style={{ marginRight: 5 }} />
                      <Text style={{ fontSize: 12, color: form.category === c.key ? c.color : C.gray, fontWeight: "700" }}>{c.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={S.inputLabel}>DESCRIPTION（任意）</Text>
                <TextInput style={S.input} placeholder="例: 毎日30分練習" placeholderTextColor={C.muted} value={form.description} onChangeText={v => setForm({ ...form, description: v })} multiline />
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={S.inputLabel}>TARGET DATE</Text>
                    <TextInput style={S.input} placeholder="2026-12-31" placeholderTextColor={C.muted} value={form.target_date} onChangeText={v => setForm({ ...form, target_date: v })} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={S.inputLabel}>PROGRESS (%)</Text>
                    <TextInput style={S.input} placeholder="0" placeholderTextColor={C.muted} value={form.progress} onChangeText={v => setForm({ ...form, progress: v })} keyboardType="numeric" />
                  </View>
                </View>
                <View style={[S.sheetBtns, { marginBottom: 28 }]}>
                  <TouchableOpacity style={S.cancelBtn} onPress={() => setShowModal(false)}><Text style={S.cancelText}>CANCEL</Text></TouchableOpacity>
                  <TouchableOpacity style={[S.primaryBtn, glow(C.orange, 8, 0.4), loading && { opacity: 0.5 }]} onPress={handleSave} disabled={loading}>
                    <Text style={S.primaryText}>{loading ? "..." : "SAVE"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10 },
  eyebrow: { fontSize: 10, fontWeight: "700", color: C.orange, letterSpacing: 3, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: C.white, letterSpacing: -0.5 },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.orange, alignItems: "center", justifyContent: "center" },
  statCard: { flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 16, alignItems: "center", borderWidth: 1, borderColor: C.border },
  statLabel: { fontSize: 9, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 5 },
  statValue: { fontSize: 24, fontWeight: "900", letterSpacing: -0.5 },
  section: { marginHorizontal: 24, marginTop: 24 },
  sectionLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5, marginBottom: 14 },
  goalCard: { backgroundColor: C.card, borderRadius: 16, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: C.border, overflow: "hidden" },
  goalAccent: { position: "absolute", left: 0, top: 0, bottom: 0, width: 3 },
  goalIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  goalTitle: { fontSize: 15, fontWeight: "700", color: C.white, letterSpacing: 0.1, flex: 1 },
  goalDesc: { fontSize: 12, color: C.gray, marginTop: 3, letterSpacing: 0.3 },
  goalDate: { fontSize: 10, fontWeight: "700", color: C.muted, marginTop: 4, letterSpacing: 1.5 },
  progressLabel: { fontSize: 9, fontWeight: "700", color: C.muted, letterSpacing: 1.5 },
  progressPct: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  catPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 22, backgroundColor: C.card2, borderWidth: 1, borderColor: C.border, flexDirection: "row", alignItems: "center" },
  catPillText: { fontSize: 10, fontWeight: "800", color: C.gray, letterSpacing: 1 },
  emptyState: { alignItems: "center", paddingVertical: 48 },
  emptyText: { color: C.muted, fontSize: 13, marginTop: 10, letterSpacing: 0.5 },
  doneRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  sheet: { flex: 1, justifyContent: "flex-end", backgroundColor: C.overlay },
  sheetBox: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, borderTopWidth: 1, borderColor: C.border },
  sheetHandle: { width: 40, height: 4, backgroundColor: C.muted, borderRadius: 2, alignSelf: "center", marginBottom: 24 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: C.white, letterSpacing: -0.3, marginBottom: 22 },
  inputLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, backgroundColor: C.card2, marginBottom: 18, color: C.white },
  catChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 22, backgroundColor: C.card2, borderWidth: 1, borderColor: C.border, flexDirection: "row", alignItems: "center" },
  sheetBtns: { flexDirection: "row", gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, backgroundColor: C.card2, borderRadius: 14, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: C.border },
  cancelText: { fontSize: 13, fontWeight: "700", color: C.gray, letterSpacing: 1.5 },
  primaryBtn: { flex: 1, backgroundColor: C.orange, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  primaryText: { fontSize: 13, fontWeight: "800", color: C.bg, letterSpacing: 1.5 },
});
