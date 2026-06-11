import { useState, useEffect, useCallback, useRef } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal, Alert, RefreshControl, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { StudySession } from "@/lib/types";
import { C, glow } from "@/lib/theme";

const today = new Date().toISOString().split("T")[0];
const weekAgo = (() => { const d = new Date(); d.setDate(d.getDate() - 6); return d.toISOString().split("T")[0]; })();

export default function StudyScreen() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSecs, setTimerSecs] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [form, setForm] = useState({ subject: "", duration_minutes: "", note: "" });

  const weekSessions = sessions.filter(s => s.date >= weekAgo);
  const todaySessions = sessions.filter(s => s.date === today);
  const weekMins = weekSessions.reduce((s, r) => s + r.duration_minutes, 0);
  const todayMins = todaySessions.reduce((s, r) => s + r.duration_minutes, 0);
  const subjects = weekSessions.reduce<Record<string, number>>((acc, s) => { acc[s.subject] = (acc[s.subject] || 0) + s.duration_minutes; return acc; }, {});

  const fetchSessions = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("study_sessions").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(30);
    if (data) setSessions(data);
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchSessions(); setRefreshing(false); }, [fetchSessions]);

  useEffect(() => {
    if (timerActive) { timerRef.current = setInterval(() => setTimerSecs(s => s + 1), 1000); }
    else { if (timerRef.current) clearInterval(timerRef.current); }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerActive]);

  function fmtTime(s: number) {
    return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function stopTimer() {
    setTimerActive(false);
    if (timerSecs >= 60) { setForm({ subject: "", duration_minutes: String(Math.floor(timerSecs / 60)), note: "" }); setShowModal(true); }
    setTimerSecs(0);
  }

  async function handleAdd() {
    if (!form.subject || !form.duration_minutes) { Alert.alert("エラー", "科目と時間を入力してください"); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("study_sessions").insert({ user_id: user.id, subject: form.subject, duration_minutes: Number(form.duration_minutes), note: form.note, date: today });
    setLoading(false);
    if (error) Alert.alert("エラー", error.message);
    else { setShowModal(false); setForm({ subject: "", duration_minutes: "", note: "" }); fetchSessions(); }
  }

  async function handleDelete(id: string) {
    Alert.alert("削除", "削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      { text: "削除", style: "destructive", onPress: async () => { await supabase.from("study_sessions").delete().eq("id", id); fetchSessions(); } }
    ]);
  }

  return (
    <SafeAreaView style={S.safe}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.cyan} />} showsVerticalScrollIndicator={false}>

        <View style={S.header}>
          <View>
            <Text style={S.eyebrow}>LEARNING</Text>
            <Text style={S.headerTitle}>学習管理</Text>
          </View>
          <TouchableOpacity style={[S.addBtn, glow(C.cyan, 10, 0.5)]} onPress={() => setShowModal(true)}>
            <MaterialCommunityIcons name="plus" size={22} color={C.bg} />
          </TouchableOpacity>
        </View>

        {/* タイマーカード */}
        <View style={[S.timerCard, timerActive && glow(C.cyan, 20, 0.3)]}>
          <View style={[S.accentLine, { backgroundColor: C.cyan }]} />
          <Text style={S.timerLabel}>FOCUS TIMER</Text>
          <Text style={[S.timerDisplay, timerActive && { color: C.cyan }]}>{fmtTime(timerSecs)}</Text>
          <TouchableOpacity
            style={[S.timerBtn, timerActive ? { backgroundColor: C.pink, ...glow(C.pink, 10, 0.4) } : { backgroundColor: C.cyan, ...glow(C.cyan, 10, 0.4) }]}
            onPress={timerActive ? stopTimer : () => setTimerActive(true)}
          >
            <Text style={[S.timerBtnText, { color: timerActive ? C.white : C.bg }]}>
              {timerActive ? "■  STOP & LOG" : "▶  START"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 統計 */}
        <View style={S.statsRow}>
          {[
            { label: "TODAY", value: `${Math.floor(todayMins / 60)}h ${todayMins % 60}m` },
            { label: "THIS WEEK", value: `${Math.floor(weekMins / 60)}h ${weekMins % 60}m` },
          ].map(s => (
            <View key={s.label} style={[S.statCard, glow(C.cyan, 8, 0.1)]}>
              <Text style={S.statLabel}>{s.label}</Text>
              <Text style={S.statValue}>{s.value}</Text>
            </View>
          ))}
        </View>

        {/* 科目別 */}
        {Object.keys(subjects).length > 0 && (
          <View style={S.section}>
            <Text style={S.sectionLabel}>WEEKLY SUBJECTS</Text>
            {Object.entries(subjects).sort(([, a], [, b]) => b - a).map(([sub, mins]) => {
              const pct = Math.round((mins / weekMins) * 100);
              return (
                <View key={sub} style={S.subjectRow}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
                      <Text style={S.subjectName}>{sub}</Text>
                      <Text style={S.subjectTime}>{Math.floor(mins / 60)}h {mins % 60}m</Text>
                    </View>
                    <View style={{ backgroundColor: C.muted, borderRadius: 2, height: 3 }}>
                      <View style={{ height: 3, borderRadius: 2, backgroundColor: C.cyan, width: `${pct}%` as any }} />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* 履歴 */}
        <View style={[S.section, { marginBottom: 36 }]}>
          <Text style={S.sectionLabel}>RECENT SESSIONS</Text>
          {sessions.length === 0 ? (
            <View style={S.emptyState}><MaterialCommunityIcons name="book-open-outline" size={40} color={C.muted} /><Text style={S.emptyText}>学習を記録しましょう</Text></View>
          ) : sessions.slice(0, 15).map(s => (
            <View key={s.id} style={S.sessionRow}>
              <View style={S.sessionDot} />
              <View style={{ flex: 1 }}>
                <Text style={S.sessionSubject}>{s.subject}</Text>
                {s.note ? <Text style={S.sessionNote}>{s.note}</Text> : null}
                <Text style={S.sessionDate}>{s.date}</Text>
              </View>
              <Text style={S.sessionDuration}>{s.duration_minutes}m</Text>
              <TouchableOpacity style={{ marginLeft: 14 }} onPress={() => handleDelete(s.id)}>
                <MaterialCommunityIcons name="trash-can-outline" size={15} color={C.muted} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <View style={S.sheet}>
            <View style={S.sheetBox}>
              <View style={S.sheetHandle} />
              <Text style={S.sheetTitle}>学習を記録</Text>
              <Text style={S.inputLabel}>科目・内容</Text>
              <TextInput style={S.input} placeholder="例: 英語リスニング" placeholderTextColor={C.muted} value={form.subject} onChangeText={v => setForm({ ...form, subject: v })} />
              <Text style={S.inputLabel}>学習時間（分）</Text>
              <TextInput style={S.input} placeholder="例: 60" placeholderTextColor={C.muted} value={form.duration_minutes} onChangeText={v => setForm({ ...form, duration_minutes: v })} keyboardType="numeric" />
              <Text style={S.inputLabel}>メモ（任意）</Text>
              <TextInput style={S.input} placeholder="例: 教科書 p.50-70" placeholderTextColor={C.muted} value={form.note} onChangeText={v => setForm({ ...form, note: v })} />
              <View style={S.sheetBtns}>
                <TouchableOpacity style={S.cancelBtn} onPress={() => setShowModal(false)}><Text style={S.cancelText}>CANCEL</Text></TouchableOpacity>
                <TouchableOpacity style={[S.primaryBtn, glow(C.cyan, 8, 0.4), loading && { opacity: 0.5 }]} onPress={handleAdd} disabled={loading}>
                  <Text style={S.primaryText}>{loading ? "…" : "LOG"}</Text>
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
  eyebrow: { fontSize: 10, fontWeight: "700", color: C.cyan, letterSpacing: 3, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: C.white, letterSpacing: -0.5 },
  addBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.cyan, alignItems: "center", justifyContent: "center" },
  timerCard: { marginHorizontal: 24, marginTop: 16, backgroundColor: C.card, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: C.border, alignItems: "center", overflow: "hidden" },
  accentLine: { position: "absolute", top: 0, left: 0, right: 0, height: 2 },
  timerLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5, marginBottom: 12 },
  timerDisplay: { fontSize: 56, fontWeight: "900", color: C.white, letterSpacing: 2, fontVariant: ["tabular-nums"], marginBottom: 24 },
  timerBtn: { paddingHorizontal: 40, paddingVertical: 14, borderRadius: 32 },
  timerBtnText: { fontSize: 13, fontWeight: "800", letterSpacing: 2 },
  statsRow: { flexDirection: "row", gap: 12, marginHorizontal: 24, marginTop: 16 },
  statCard: { flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 18, alignItems: "center", borderWidth: 1, borderColor: C.border },
  statLabel: { fontSize: 9, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 6 },
  statValue: { fontSize: 20, fontWeight: "900", color: C.cyan, letterSpacing: -0.5 },
  section: { marginHorizontal: 24, marginTop: 28 },
  sectionLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5, marginBottom: 14 },
  subjectRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  subjectName: { fontSize: 14, fontWeight: "600", color: C.white, letterSpacing: 0.2 },
  subjectTime: { fontSize: 13, fontWeight: "800", color: C.cyan, fontVariant: ["tabular-nums"] },
  emptyState: { alignItems: "center", paddingVertical: 48 },
  emptyText: { color: C.muted, fontSize: 13, marginTop: 10, letterSpacing: 0.5 },
  sessionRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  sessionDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.cyan, marginRight: 14 },
  sessionSubject: { fontSize: 14, fontWeight: "600", color: C.white, letterSpacing: 0.2 },
  sessionNote: { fontSize: 11, color: C.gray, marginTop: 1, letterSpacing: 0.3 },
  sessionDate: { fontSize: 11, color: C.muted, marginTop: 1, letterSpacing: 0.3 },
  sessionDuration: { fontSize: 15, fontWeight: "800", color: C.cyan, marginRight: 4, fontVariant: ["tabular-nums"] },
  sheet: { flex: 1, justifyContent: "flex-end", backgroundColor: C.overlay },
  sheetBox: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, borderTopWidth: 1, borderColor: C.border },
  sheetHandle: { width: 40, height: 4, backgroundColor: C.muted, borderRadius: 2, alignSelf: "center", marginBottom: 24 },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: C.white, letterSpacing: -0.3, marginBottom: 22 },
  inputLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, backgroundColor: C.card2, marginBottom: 18, color: C.white },
  sheetBtns: { flexDirection: "row", gap: 12, marginTop: 4 },
  cancelBtn: { flex: 1, backgroundColor: C.card2, borderRadius: 14, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: C.border },
  cancelText: { fontSize: 13, fontWeight: "700", color: C.gray, letterSpacing: 1.5 },
  primaryBtn: { flex: 1, backgroundColor: C.cyan, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  primaryText: { fontSize: 13, fontWeight: "800", color: C.bg, letterSpacing: 1.5 },
});
