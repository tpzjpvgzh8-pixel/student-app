import { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { C, glow } from "@/lib/theme";

type MCIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

type DayData = {
  spendTotal: number;
  mealKcal: number;
  studyMins: number;
  mood: number | null;
};

const DAYS_OF_WEEK = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const MOOD_LABELS: Record<number, { label: string; color: string; icon: MCIcon }> = {
  1: { label: "ROUGH", color: C.pink,   icon: "emoticon-cry-outline" },
  2: { label: "MEH",   color: C.orange, icon: "emoticon-sad-outline" },
  3: { label: "OK",    color: C.gray,   icon: "emoticon-neutral-outline" },
  4: { label: "GOOD",  color: C.green,  icon: "emoticon-happy-outline" },
  5: { label: "GREAT", color: C.cyan,   icon: "emoticon-excited-outline" },
};

function daysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate(); }
function firstWeekday(y: number, m: number) { return new Date(y, m, 1).getDay(); }
function pad2(n: number) { return String(n).padStart(2, "0"); }
function dateStr(y: number, m: number, d: number) { return `${y}-${pad2(m + 1)}-${pad2(d)}`; }

export default function CalendarScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number>(now.getDate());
  const [dayData, setDayData] = useState<Record<string, DayData>>({});

  const monthStart = `${year}-${pad2(month + 1)}-01`;
  const monthEnd   = `${year}-${pad2(month + 1)}-${pad2(daysInMonth(year, month))}`;

  const fetchMonth = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [expRes, mealRes, studyRes, moodRes] = await Promise.all([
      supabase.from("expenses").select("date, amount").eq("user_id", user.id).gte("date", monthStart).lte("date", monthEnd),
      supabase.from("meals").select("date, calories").eq("user_id", user.id).gte("date", monthStart).lte("date", monthEnd),
      supabase.from("study_sessions").select("date, duration_minutes").eq("user_id", user.id).gte("date", monthStart).lte("date", monthEnd),
      supabase.from("mood_entries").select("date, mood").eq("user_id", user.id).gte("date", monthStart).lte("date", monthEnd),
    ]);

    const map: Record<string, DayData> = {};
    const ensure = (d: string) => { if (!map[d]) map[d] = { spendTotal: 0, mealKcal: 0, studyMins: 0, mood: null }; };

    expRes.data?.forEach(r => { ensure(r.date); map[r.date].spendTotal += r.amount; });
    mealRes.data?.forEach(r => { ensure(r.date); map[r.date].mealKcal += r.calories; });
    studyRes.data?.forEach(r => { ensure(r.date); map[r.date].studyMins += r.duration_minutes; });
    moodRes.data?.forEach(r => { ensure(r.date); map[r.date].mood = r.mood; });

    setDayData(map);
  }, [year, month]);

  useEffect(() => { fetchMonth(); }, [fetchMonth]);

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); } else { setMonth(m => m - 1); }
    setSelectedDay(1);
  }
  function nextMonth() {
    const today = new Date();
    if (year === today.getFullYear() && month === today.getMonth()) return;
    if (month === 11) { setYear(y => y + 1); setMonth(0); } else { setMonth(m => m + 1); }
    setSelectedDay(1);
  }

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const totalDays = daysInMonth(year, month);
  const startOffset = firstWeekday(year, month);
  const today = now.getDate();

  const selectedKey = dateStr(year, month, selectedDay);
  const sel = dayData[selectedKey] ?? null;

  const hasAny = (d: DayData) => d.spendTotal > 0 || d.mealKcal > 0 || d.studyMins > 0 || d.mood !== null;

  const DOTS: { key: keyof DayData; color: string }[] = [
    { key: "spendTotal", color: C.green  },
    { key: "mealKcal",   color: C.yellow },
    { key: "studyMins",  color: C.cyan   },
  ];

  return (
    <SafeAreaView style={S.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ヘッダー */}
        <View style={S.header}>
          <View>
            <Text style={S.eyebrow}>REVIEW</Text>
            <Text style={S.headerTitle}>カレンダー</Text>
          </View>
        </View>

        {/* 月ナビゲーション */}
        <View style={S.monthNav}>
          <TouchableOpacity style={S.navBtn} onPress={prevMonth}>
            <MaterialCommunityIcons name="chevron-left" size={22} color={C.white} />
          </TouchableOpacity>
          <View style={{ alignItems: "center" }}>
            <Text style={S.monthLabel}>{MONTH_NAMES[month]}</Text>
            <Text style={S.yearLabel}>{year}</Text>
          </View>
          <TouchableOpacity style={[S.navBtn, isCurrentMonth && { opacity: 0.2 }]} onPress={nextMonth} disabled={isCurrentMonth}>
            <MaterialCommunityIcons name="chevron-right" size={22} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* 曜日ヘッダー */}
        <View style={S.weekRow}>
          {DAYS_OF_WEEK.map((d, i) => (
            <Text key={d} style={[S.weekLabel, (i === 0 || i === 6) && { color: C.muted }]}>{d}</Text>
          ))}
        </View>

        {/* カレンダーグリッド */}
        <View style={S.grid}>
          {Array.from({ length: startOffset }).map((_, i) => (
            <View key={`e${i}`} style={S.dayCell} />
          ))}
          {Array.from({ length: totalDays }).map((_, i) => {
            const day = i + 1;
            const key = dateStr(year, month, day);
            const data = dayData[key];
            const isToday = isCurrentMonth && day === today;
            const isSelected = day === selectedDay;
            const isFuture = isCurrentMonth && day > today;

            return (
              <TouchableOpacity
                key={day}
                style={[
                  S.dayCell,
                  isSelected && [S.dayCellSelected, glow(C.green, 8, 0.3)],
                  isFuture && { opacity: 0.25 },
                ]}
                onPress={() => !isFuture && setSelectedDay(day)}
                disabled={isFuture}
              >
                <Text style={[
                  S.dayNum,
                  isToday && { color: C.green, fontWeight: "900" },
                  isSelected && { color: C.bg },
                ]}>
                  {day}
                </Text>
                {data && hasAny(data) && (
                  <View style={S.dotRow}>
                    {DOTS.map(dot => {
                      const val = data[dot.key];
                      const active = val !== null && val !== 0;
                      return active ? (
                        <View key={dot.key} style={[S.dot, { backgroundColor: dot.color }]} />
                      ) : null;
                    })}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 凡例 */}
        <View style={S.legend}>
          {[
            { color: C.green,  label: "支出" },
            { color: C.yellow, label: "食事" },
            { color: C.cyan,   label: "学習" },
          ].map(l => (
            <View key={l.label} style={S.legendItem}>
              <View style={[S.legendDot, { backgroundColor: l.color }]} />
              <Text style={S.legendLabel}>{l.label}</Text>
            </View>
          ))}
        </View>

        {/* 選択日サマリー */}
        <View style={S.summarySection}>
          <Text style={S.sectionLabel}>
            {MONTH_NAMES[month].toUpperCase().slice(0, 3)} {pad2(selectedDay)} — DAILY LOG
          </Text>

          {sel ? (
            <View style={S.summaryCard}>
              <View style={[S.summaryAccent, { backgroundColor: C.white }]} />
              {[
                {
                  show: sel.spendTotal > 0,
                  icon: "cash-multiple" as MCIcon,
                  color: C.green,
                  label: "MONEY",
                  value: `¥${sel.spendTotal.toLocaleString()}`,
                },
                {
                  show: sel.mealKcal > 0,
                  icon: "silverware-fork-knife" as MCIcon,
                  color: C.yellow,
                  label: "MEALS",
                  value: `${sel.mealKcal} kcal`,
                },
                {
                  show: sel.studyMins > 0,
                  icon: "book-open-variant" as MCIcon,
                  color: C.cyan,
                  label: "STUDY",
                  value: `${Math.floor(sel.studyMins / 60)}h ${sel.studyMins % 60}m`,
                },
                {
                  show: sel.mood !== null,
                  icon: sel.mood ? MOOD_LABELS[sel.mood].icon : "emoticon-neutral-outline" as MCIcon,
                  color: sel.mood ? MOOD_LABELS[sel.mood].color : C.gray,
                  label: "MOOD",
                  value: sel.mood ? MOOD_LABELS[sel.mood].label : "—",
                },
              ].filter(r => r.show).map(row => (
                <View key={row.label} style={S.summaryRow}>
                  <View style={[S.summaryIconBox, { backgroundColor: row.color + "18" }]}>
                    <MaterialCommunityIcons name={row.icon} size={18} color={row.color} />
                  </View>
                  <Text style={S.summaryRowLabel}>{row.label}</Text>
                  <Text style={[S.summaryRowValue, { color: row.color }]}>{row.value}</Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={S.emptyDay}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={36} color={C.muted} />
              <Text style={S.emptyText}>この日の記録はありません</Text>
            </View>
          )}
        </View>

        <View style={{ height: 36 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  header: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 4 },
  eyebrow: { fontSize: 10, fontWeight: "700", color: C.white, letterSpacing: 3, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: C.white, letterSpacing: -0.5 },

  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 28, paddingVertical: 20 },
  navBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  monthLabel: { fontSize: 20, fontWeight: "800", color: C.white, letterSpacing: -0.3 },
  yearLabel: { fontSize: 11, fontWeight: "600", color: C.gray, letterSpacing: 1.5, marginTop: 2 },

  weekRow: { flexDirection: "row", paddingHorizontal: 16, marginBottom: 4 },
  weekLabel: { flex: 1, textAlign: "center", fontSize: 9, fontWeight: "700", color: C.gray, letterSpacing: 1 },

  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, rowGap: 6 },
  dayCell: { width: "14.28%", aspectRatio: 0.9, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  dayCellSelected: { backgroundColor: C.green },
  dayNum: { fontSize: 13, fontWeight: "600", color: C.white },
  dotRow: { flexDirection: "row", gap: 2, marginTop: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },

  legend: { flexDirection: "row", justifyContent: "center", gap: 20, marginTop: 14, marginBottom: 6 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendLabel: { fontSize: 10, fontWeight: "600", color: C.gray, letterSpacing: 0.5 },

  summarySection: { marginHorizontal: 24, marginTop: 24 },
  sectionLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5, marginBottom: 14 },

  summaryCard: { backgroundColor: C.card, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: C.border, overflow: "hidden" },
  summaryAccent: { position: "absolute", top: 0, left: 0, right: 0, height: 1, opacity: 0.15 },
  summaryRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  summaryIconBox: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 14 },
  summaryRowLabel: { flex: 1, fontSize: 11, fontWeight: "700", color: C.gray, letterSpacing: 1.5 },
  summaryRowValue: { fontSize: 16, fontWeight: "800", letterSpacing: -0.3, fontVariant: ["tabular-nums"] },

  emptyDay: { alignItems: "center", paddingVertical: 40, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border },
  emptyText: { color: C.muted, fontSize: 13, marginTop: 10, letterSpacing: 0.5 },
});
