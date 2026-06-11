import { useState, useCallback } from "react";
import { View, Text, TouchableOpacity, TextInput, Modal, FlatList, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { PHRASES, PHRASE_CATEGORIES, Phrase } from "@/lib/englishPhrases";
import { C, glow } from "@/lib/theme";

export default function EnglishScreen() {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Phrase | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [favOnly, setFavOnly] = useState(false);

  const phrases = useCallback(() => {
    let r = PHRASES;
    if (selectedCat) r = r.filter(p => p.category === selectedCat);
    if (favOnly) r = r.filter(p => favorites.has(p.id));
    if (search.trim()) { const q = search.toLowerCase(); r = r.filter(p => p.japanese.includes(q) || p.english.toLowerCase().includes(q)); }
    return r;
  }, [selectedCat, search, favorites, favOnly])();

  function toggleFav(id: string) {
    setFavorites(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  return (
    <SafeAreaView style={S.safe}>
      <View style={S.header}>
        <View>
          <Text style={S.eyebrow}>PHRASE BOOK</Text>
          <Text style={S.headerTitle}>英会話</Text>
        </View>
        <TouchableOpacity
          style={[S.favToggle, favOnly && { backgroundColor: C.yellow, borderColor: C.yellow, ...glow(C.yellow, 8, 0.4) }]}
          onPress={() => setFavOnly(!favOnly)}
        >
          <Text style={{ fontSize: 12, fontWeight: "800", color: favOnly ? C.bg : C.gray, letterSpacing: 1 }}>★ FAV</Text>
        </TouchableOpacity>
      </View>

      <View style={S.searchBar}>
        <MaterialCommunityIcons name="magnify" size={15} color={C.muted} style={{ marginRight: 10 }} />
        <TextInput
          style={{ flex: 1, fontSize: 15, color: C.white, letterSpacing: 0.2 }}
          placeholder="Search phrases..."
          placeholderTextColor={C.muted}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch("")}>
            <MaterialCommunityIcons name="close-circle" size={16} color={C.muted} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 48 }} contentContainerStyle={S.catScroll}>
        <TouchableOpacity style={[S.catPill, !selectedCat && S.catPillActive]} onPress={() => setSelectedCat(null)}>
          <Text style={[S.catPillText, !selectedCat && { color: C.bg }]}>ALL</Text>
        </TouchableOpacity>
        {PHRASE_CATEGORIES.map(c => (
          <TouchableOpacity
            key={c}
            style={[S.catPill, selectedCat === c && S.catPillActive]}
            onPress={() => setSelectedCat(selectedCat === c ? null : c)}
          >
            <Text style={[S.catPillText, selectedCat === c && { color: C.bg }]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={phrases}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 36 }}
        ListEmptyComponent={
          <View style={S.emptyState}>
            <MaterialCommunityIcons name="text-search" size={40} color={C.muted} />
            <Text style={S.emptyText}>フレーズが見つかりません</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={S.phraseCard} onPress={() => setSelected(item)}>
            <View style={[S.catDot, { backgroundColor: C.purple }]} />
            <View style={{ flex: 1 }}>
              <Text style={S.phraseCat}>{item.category}</Text>
              <Text style={S.phraseJa}>{item.japanese}</Text>
              <Text style={S.phraseEn}>{item.english}</Text>
            </View>
            <TouchableOpacity style={{ padding: 4 }} onPress={() => toggleFav(item.id)}>
              <MaterialCommunityIcons
                name={favorites.has(item.id) ? "star" : "star-outline"}
                size={18}
                color={favorites.has(item.id) ? C.yellow : C.muted}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <Modal visible={!!selected} transparent animationType="slide">
        <View style={S.sheet}>
          <View style={S.sheetBox}>
            {selected && (
              <>
                <View style={S.sheetHandle} />
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <Text style={S.detailCat}>{selected.category}</Text>
                  <TouchableOpacity onPress={() => setSelected(null)}>
                    <MaterialCommunityIcons name="close" size={22} color={C.gray} />
                  </TouchableOpacity>
                </View>
                <Text style={S.detailJa}>{selected.japanese}</Text>
                <View style={[S.engBox, glow(C.purple, 12, 0.25)]}>
                  <Text style={S.detailEn}>{selected.english}</Text>
                </View>
                <Text style={S.exLabel}>EXAMPLE</Text>
                <Text style={S.exText}>{selected.example}</Text>
                <TouchableOpacity
                  style={[S.favBtn, favorites.has(selected.id) && { backgroundColor: C.yellow, borderColor: C.yellow, ...glow(C.yellow, 8, 0.35) }]}
                  onPress={() => toggleFav(selected.id)}
                >
                  <Text style={{ fontWeight: "800", fontSize: 13, letterSpacing: 1, color: favorites.has(selected.id) ? C.bg : C.gray }}>
                    {favorites.has(selected.id) ? "★  UNFAVORITE" : "★  ADD TO FAVORITES"}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10 },
  eyebrow: { fontSize: 10, fontWeight: "700", color: C.purple, letterSpacing: 3, marginBottom: 2 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: C.white, letterSpacing: -0.5 },
  favToggle: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 22, borderWidth: 1, borderColor: C.border, backgroundColor: C.card2 },
  searchBar: { flexDirection: "row", alignItems: "center", marginHorizontal: 24, marginBottom: 12, backgroundColor: C.card, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: C.border },
  catScroll: { paddingHorizontal: 24, gap: 8, alignItems: "center", paddingBottom: 10 },
  catPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22, backgroundColor: C.card2, borderWidth: 1, borderColor: C.border },
  catPillActive: { backgroundColor: C.purple, borderColor: C.purple },
  catPillText: { fontSize: 10, fontWeight: "800", color: C.gray, letterSpacing: 1.2 },
  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyText: { color: C.muted, fontSize: 13, marginTop: 10, letterSpacing: 0.5 },
  phraseCard: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  catDot: { width: 5, height: 5, borderRadius: 3, marginTop: 7, marginRight: 14 },
  phraseCat: { fontSize: 9, fontWeight: "800", color: C.purple, letterSpacing: 1.5, marginBottom: 3 },
  phraseJa: { fontSize: 14, fontWeight: "700", color: C.white, letterSpacing: 0.2, marginBottom: 2 },
  phraseEn: { fontSize: 14, fontWeight: "500", color: C.cyan, letterSpacing: 0.2, marginBottom: 2 },
  phrasePron: { fontSize: 11, color: C.gray, letterSpacing: 0.3 },
  sheet: { flex: 1, justifyContent: "flex-end", backgroundColor: C.overlay },
  sheetBox: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, borderTopWidth: 1, borderColor: C.border },
  sheetHandle: { width: 40, height: 4, backgroundColor: C.muted, borderRadius: 2, alignSelf: "center", marginBottom: 22 },
  detailCat: { fontSize: 10, fontWeight: "800", color: C.purple, letterSpacing: 2 },
  detailJa: { fontSize: 22, fontWeight: "800", color: C.white, letterSpacing: -0.3, marginBottom: 16 },
  engBox: { backgroundColor: C.purple + "18", borderRadius: 16, padding: 18, marginBottom: 20, borderWidth: 1, borderColor: C.purple + "44" },
  detailEn: { fontSize: 20, fontWeight: "800", color: C.purple, letterSpacing: -0.2 },
  detailPron: { fontSize: 13, color: C.gray, marginTop: 6, letterSpacing: 0.3 },
  exLabel: { fontSize: 10, fontWeight: "700", color: C.gray, letterSpacing: 2, marginBottom: 8 },
  exText: { fontSize: 14, color: C.white, lineHeight: 22, letterSpacing: 0.2, marginBottom: 22 },
  favBtn: { backgroundColor: C.card2, borderRadius: 14, paddingVertical: 16, alignItems: "center", borderWidth: 1, borderColor: C.border },
});
