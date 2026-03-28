import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, ScrollView, StyleSheet,
} from 'react-native';
import SectionHeader from '../components/SectionHeader';
import CardChip from '../components/CardChip';
import PickerModal from '../components/PickerModal';
import { ALL_CARDS, MANA_COLORS, COLOR_NAMES, RARITY_COLOR } from '../constants/cards';

const COLOR_OPTIONS = [
  { value: 'ALL', label: 'All Colors' },
  ...Object.entries(MANA_COLORS).map(([k, v]) => ({ value: k, label: `${v} ${COLOR_NAMES[k]}` })),
];

const TYPE_OPTIONS = [
  { value: 'ALL', label: 'All Types' },
  { value: 'Creature', label: 'Creatures' },
  { value: 'Instant', label: 'Instants' },
  { value: 'Sorcery', label: 'Sorceries' },
  { value: 'Enchantment', label: 'Enchantments' },
  { value: 'Artifact', label: 'Artifacts' },
  { value: 'Land', label: 'Lands' },
];

const SORT_OPTIONS = [
  { value: 'name', label: 'A → Z' },
  { value: 'cmc', label: 'Mana Cost' },
];

export default function CollectionModule({ collection, setCollection, t }) {
  const [search, setSearch] = useState('');
  const [filterColor, setFilterColor] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [sort, setSort] = useState('name');

  const myCards = ALL_CARDS.filter(c => collection[c.id]);
  const filtered = myCards
    .filter(c => {
      if (filterColor !== 'ALL' && c.color !== filterColor) return false;
      if (filterType !== 'ALL' && !c.type.includes(filterType)) return false;
      if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : a.cmc - b.cmc));

  const totalCards = Object.values(collection).reduce((s, v) => s + v, 0);

  const colorStats = Object.entries(MANA_COLORS).map(([c, e]) => ({
    color: c,
    emoji: e,
    count: myCards.filter(x => x.color === c).reduce((s, x) => s + (collection[x.id] || 0), 0),
  })).filter(x => x.count > 0);

  const rarityStats = ['Common', 'Uncommon', 'Rare', 'Mythic'].map(r => ({
    rarity: r,
    count: myCards.filter(x => x.rarity === r).reduce((s, x) => s + (collection[x.id] || 0), 0),
  })).filter(x => x.count > 0);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 30 }}>
      <SectionHeader
        icon="📦"
        title="My Collection"
        subtitle={`${totalCards} cards · ${myCards.length} unique`}
        t={t}
      />

      {/* Stats Row */}
      {myCards.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
          {colorStats.map(s => (
            <View key={s.color} style={[styles.statBadge, { backgroundColor: t.surface, borderColor: t.border }]}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={[styles.statCount, { color: t.gold, fontFamily: t.font }]}>{s.count}</Text>
            </View>
          ))}
          {rarityStats.map(s => (
            <View key={s.rarity} style={[styles.statBadge, { backgroundColor: t.surface, borderColor: t.border }]}>
              <Text style={[styles.statRarity, { color: RARITY_COLOR[s.rarity], fontFamily: t.font }]}>{s.rarity}</Text>
              <Text style={[styles.statCount, { color: t.gold, fontFamily: t.font }]}>{s.count}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Filters */}
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="🔍 Search cards..."
        placeholderTextColor={t.textMuted}
        style={[styles.searchInput, { backgroundColor: t.card, borderColor: t.border, color: t.text, fontFamily: t.font }]}
      />
      <View style={styles.filterRow}>
        <PickerModal value={filterColor} options={COLOR_OPTIONS} onChange={setFilterColor} t={t} style={{ flex: 1 }} />
        <View style={{ width: 8 }} />
        <PickerModal value={filterType} options={TYPE_OPTIONS} onChange={setFilterType} t={t} style={{ flex: 1 }} />
        <View style={{ width: 8 }} />
        <PickerModal value={sort} options={SORT_OPTIONS} onChange={setSort} t={t} style={{ flex: 0.7 }} />
      </View>

      {myCards.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={[styles.emptyTitle, { color: t.text, fontFamily: t.font }]}>Collection is empty</Text>
          <Text style={[styles.emptyHint, { color: t.textMuted, fontFamily: t.font }]}>Go to Scanner to add cards!</Text>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyTitle, { color: t.textMuted, fontFamily: t.font }]}>No cards match filters</Text>
        </View>
      ) : (
        filtered.map(card => (
          <View key={card.id} style={styles.cardRow}>
            <View style={{ flex: 1 }}>
              <CardChip card={card} qty={collection[card.id]} t={t} />
            </View>
            <View style={styles.qtyButtons}>
              <TouchableOpacity
                onPress={() => setCollection(prev => ({ ...prev, [card.id]: (prev[card.id] || 0) + 1 }))}
                style={[styles.qtyBtn, { backgroundColor: '#27ae60' }]}
              >
                <Text style={styles.qtyBtnText}>＋</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setCollection(prev => {
                  const n = { ...prev };
                  if (n[card.id] > 1) n[card.id]--;
                  else delete n[card.id];
                  return n;
                })}
                style={[styles.qtyBtn, { backgroundColor: '#c0392b' }]}
              >
                <Text style={styles.qtyBtnText}>－</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  statBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    marginRight: 8,
    minWidth: 52,
  },
  statEmoji: {
    fontSize: 18,
  },
  statCount: {
    fontWeight: '800',
    fontSize: 13,
  },
  statRarity: {
    fontWeight: '800',
    fontSize: 10,
  },
  searchInput: {
    borderWidth: 2,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 16,
  },
  emptyHint: {
    fontSize: 13,
    marginTop: 6,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: 10,
    gap: 8,
  },
  qtyButtons: {
    justifyContent: 'center',
    gap: 4,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
});
