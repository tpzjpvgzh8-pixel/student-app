import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { C, glow } from "@/lib/theme";

type MCIcon = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const hour = new Date().getHours();
const greeting = hour < 12 ? "GOOD MORNING" : hour < 18 ? "GOOD AFTERNOON" : "GOOD EVENING";
const dateStr = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

const FEATURES: { route: string; icon: MCIcon; label: string; sub: string; color: string; desc: string }[] = [
  { route: "/(tabs)/money",   icon: "cash-multiple",            label: "MONEY",   sub: "お金の管理",    color: C.green,  desc: "収支・予算・カテゴリ" },
  { route: "/(tabs)/meals",   icon: "silverware-fork-knife",    label: "MEALS",   sub: "食事管理",      color: C.yellow, desc: "カロリー・栄養素" },
  { route: "/(tabs)/study",   icon: "book-open-variant",        label: "STUDY",   sub: "学習管理",      color: C.cyan,   desc: "タイマー・科目別記録" },
  { route: "/(tabs)/english", icon: "chat-processing",          label: "ENGLISH", sub: "英会話フレーズ", color: C.purple, desc: "フレーズ集・お気に入り" },
  { route: "/(tabs)/goals",   icon: "flag-checkered",           label: "GOALS",   sub: "目標管理",      color: C.orange, desc: "目標・進捗トラッキング" },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={S.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        <View style={S.header}>
          <Text style={S.greeting}>{greeting}</Text>
          <Text style={S.date}>{dateStr}</Text>
          <View style={S.divider} />
          <Text style={S.tagline}>留学生活をサポートする</Text>
          <Text style={S.appName}>Student Life</Text>
        </View>

        <View style={S.sectionRow}>
          <Text style={S.sectionLabel}>FEATURES</Text>
        </View>

        <View style={S.grid}>
          {FEATURES.map(f => (
            <TouchableOpacity
              key={f.route}
              style={[S.card, { borderTopColor: f.color }, glow(f.color, 10, 0.1)]}
              onPress={() => router.push(f.route as any)}
              activeOpacity={0.75}
            >
              <View style={[S.iconBox, { backgroundColor: f.color + "18" }]}>
                <MaterialCommunityIcons name={f.icon} size={26} color={f.color} />
              </View>
              <Text style={[S.cardLabel, { color: f.color }]}>{f.label}</Text>
              <Text style={S.cardSub}>{f.sub}</Text>
              <Text style={S.cardDesc}>{f.desc}</Text>
              <View style={[S.arrow, { backgroundColor: f.color + "22" }]}>
                <MaterialCommunityIcons name="arrow-right" size={14} color={f.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 28, paddingTop: 32, paddingBottom: 28 },
  greeting: { fontSize: 11, fontWeight: "700", color: C.green, letterSpacing: 3, marginBottom: 8 },
  date: { fontSize: 13, color: C.gray, letterSpacing: 1.5, fontWeight: "600" },
  divider: { width: 32, height: 2, backgroundColor: C.green, borderRadius: 1, marginTop: 20, marginBottom: 20 },
  tagline: { fontSize: 13, color: C.gray, letterSpacing: 0.5, marginBottom: 4 },
  appName: { fontSize: 38, fontWeight: "900", color: C.white, letterSpacing: -1 },
  sectionRow: { paddingHorizontal: 28, marginBottom: 16 },
  sectionLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2.5 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 20, gap: 12 },
  card: { width: "47%", backgroundColor: C.card, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: C.border, borderTopWidth: 2, overflow: "hidden" },
  iconBox: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  cardLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 1.5, marginBottom: 3 },
  cardSub: { fontSize: 14, fontWeight: "700", color: C.white, letterSpacing: 0.1, marginBottom: 4 },
  cardDesc: { fontSize: 11, color: C.gray, letterSpacing: 0.3, lineHeight: 16 },
  arrow: { alignSelf: "flex-end", marginTop: 14, width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
