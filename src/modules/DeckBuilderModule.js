import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import SectionHeader from '../components/SectionHeader';
import CardChip from '../components/CardChip';
import Btn from '../components/Btn';
import PickerModal from '../components/PickerModal';
import { ALL_CARDS, MANA_COLORS } from '../constants/cards';

const COLOR_OPTIONS = [
  { value: 'ALL', label: '🎨 All' },
  ...Object.entries(MANA_COLORS).map(([k, v]) => ({ value: k, label: v })),
];

export default function DeckBuilderModule({ collection, decks, setDecks, t }) {
  const [activeDeck, setActiveDeck] = useState(0);
  const [newDeckName, setNewDeckName] = useState('');
  const [search, setSearch] = useState('');
  const [filterColor, setFilterColor] = useState('ALL');

  const deck = decks[activeDeck] || { name: 'My Deck', cards: {} };
  const deckTotal = Object.values(deck.cards).reduce((s, v) => s + v, 0);

  const updateDeck = (fn) => {
    setDecks(prev => {
      const copy = [...prev];
      copy[activeDeck] = { ...copy[activeDeck], cards: fn(copy[activeDeck].cards) };
      return copy;
    });
  };

  const addToDeck = (card) => {
    const have = collection[card.id] || 0;
    const inDeck = deck.cards[card.id] || 0;
    if (inDeck >= have) return;
    updateDeck(c => ({ ...c, [card.id]: (c[card.id] || 0) + 1 }));
  };

  const removeFromDeck = (id) => {
    updateDeck(c => {
      const n = { ...c };
      if (n[id] > 1) n[id]--;
      else delete n[id];
      return n;
    });
  };

  const createDeck = () => {
    if (!newDeckName.trim()) return;
    setDecks(prev => [...prev, { name: newDeckName.trim(), cards: {} }]);
    setActiveDeck(decks.length);
    setNewDeckName('');
  };

  const available = ALL_CARDS.filter(c => {
    if (!collection[c.id]) return false;
    if (filterColor !== 'ALL' && c.color !== filterColor) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const deckCards = Object.entries(deck.cards)
    .map(([id, qty]) => ({ card: ALL_CARDS.find(c => c.id === Number(id)), qty }))
    .filter(x => x.card);

  const stats = {
    creatures: deckCards.filter(x => x.card.type.includes('Creature')).reduce((s, x) => s + x.qty, 0),
    spells: deckCards.filter(x => !x.card.type.includes('Creature') && !x.card.type.includes('Land')).reduce((s, x) => s + x.qty, 0),
    lands: deckCards.filter(x => x.card.type.includes('Land')).reduce((s, x) => s + x.qty, 0),
  };

  // Mana curve data
  const curve = [0, 1, 2, 3, 4, 5, 6].map(cmc => ({
    cmc,
    count: deckCards
      .filter(x => !x.card.type.includes('Land') && (cmc === 6 ? x.card.cmc >= 6 : x.card.cmc === cmc))
      .reduce((s, x) => s + x.qty, 0),
  }));
  const maxCurve = Math.max(...curve.map(x => x.count), 1);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <SectionHeader icon="🃏" title="Deck Builder" subtitle="Build and manage your decks" t={t} />

        {/* Deck Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow}>
          {decks.map((d, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => setActiveDeck(i)}
              style={[
                styles.tab,
                {
                  backgroundColor: activeDeck === i ? t.navActive : 'transparent',
                  borderColor: activeDeck === i ? t.navActive : t.border,
                },
              ]}
            >
              <Text style={[styles.tabText, { color: activeDeck === i ? t.navBg : t.gold, fontFamily: t.font }]}>
                {d.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* New Deck Creation */}
        <View style={styles.newDeckRow}>
          <TextInput
            value={newDeckName}
            onChangeText={setNewDeckName}
            placeholder="New deck name..."
            placeholderTextColor={t.textMuted}
            style={[styles.newDeckInput, { backgroundColor: t.card, borderColor: t.border, color: t.text, fontFamily: t.font }]}
          />
          <Btn onPress={createDeck} variant="secondary" style={styles.newDeckBtn} t={t}>
            ＋ Create
          </Btn>
        </View>

        {/* Deck Stats */}
        <View style={[styles.deckStats, { backgroundColor: t.navBg, borderColor: t.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.deckName, { color: t.goldLight, fontFamily: t.font }]}>{deck.name}</Text>
            <Text style={[styles.deckSubtitle, { color: t.textMuted, fontFamily: t.font }]}>
              {deckTotal} cards · 🐉{stats.creatures} ✨{stats.spells} 🏔️{stats.lands}
            </Text>
            <View style={[
              styles.readinessBadge,
              { backgroundColor: deckTotal >= 20 ? '#27ae6022' : '#c0392b22', borderColor: deckTotal >= 20 ? '#27ae60' : '#c0392b' },
            ]}>
              <Text style={[styles.readinessText, { color: deckTotal >= 20 ? '#27ae60' : '#e74c3c', fontFamily: t.font }]}>
                {deckTotal >= 20 ? '✓ Ready to play!' : `Need ${20 - deckTotal} more cards`}
              </Text>
            </View>
          </View>

          {/* Mana Curve Chart */}
          <View style={styles.curveContainer}>
            <Text style={[styles.curveLabel, { color: t.textMuted, fontFamily: t.font }]}>MANA CURVE</Text>
            <View style={styles.curveChart}>
              {curve.map(({ cmc, count }) => (
                <View key={cmc} style={styles.curveColumn}>
                  <View style={styles.curveBarWrap}>
                    <View
                      style={[
                        styles.curveBar,
                        {
                          backgroundColor: t.gold,
                          height: count > 0 ? Math.max(4, (count / maxCurve) * 36) : 2,
                          opacity: count > 0 ? 1 : 0.2,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.curveCmc, { color: t.textMuted }]}>{cmc === 6 ? '6+' : `${cmc}`}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Deck Card List */}
        {deckCards.length > 0 && (
          <View style={[styles.deckList, { backgroundColor: t.navBg, borderColor: t.border }]}>
            <Text style={[styles.deckListTitle, { color: t.goldLight, fontFamily: t.font }]}>Deck Contents</Text>
            {deckCards.map(({ card, qty }) => (
              <View key={card.id} style={[styles.deckListRow, { borderBottomColor: `${t.navActive}22` }]}>
                <Text style={[styles.deckListName, { color: t.goldLight, fontFamily: t.font }]} numberOfLines={1}>
                  {card.name}
                </Text>
                <Text style={[styles.deckListQty, { color: t.gold, fontFamily: t.font }]}>×{qty}</Text>
                <TouchableOpacity onPress={() => removeFromDeck(card.id)}>
                  <Text style={styles.removeBtn}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Card Pool Filters */}
        <Text style={[styles.poolLabel, { color: t.textMuted, fontFamily: t.font }]}>
          COLLECTION — tap a card to add to deck
        </Text>
        <View style={styles.filterRow}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Filter cards..."
            placeholderTextColor={t.textMuted}
            style={[styles.searchInput, { backgroundColor: t.card, borderColor: t.border, color: t.text, fontFamily: t.font, flex: 1 }]}
          />
          <View style={{ width: 8 }} />
          <PickerModal value={filterColor} options={COLOR_OPTIONS} onChange={setFilterColor} t={t} style={{ width: 80 }} />
        </View>

        {/* Card Pool */}
        {available.map(card => {
          const inDeck = deck.cards[card.id] || 0;
          const have = collection[card.id] || 0;
          const atMax = inDeck >= have;
          return (
            <View key={card.id} style={styles.poolRow}>
              <View style={{ flex: 1 }}>
                <CardChip
                  card={card}
                  qty={collection[card.id]}
                  compact
                  onPress={atMax ? undefined : () => addToDeck(card)}
                  selected={inDeck > 0}
                  t={t}
                />
                {inDeck > 0 && (
                  <Text style={[styles.inDeckNote, { color: t.gold, fontFamily: t.font }]}>
                    {inDeck}/{have} in deck
                  </Text>
                )}
              </View>
              <View style={styles.poolBtns}>
                <TouchableOpacity
                  onPress={() => addToDeck(card)}
                  disabled={atMax}
                  style={[styles.poolBtn, { backgroundColor: '#27ae60', opacity: atMax ? 0.35 : 1 }]}
                >
                  <Text style={styles.poolBtnText}>＋</Text>
                </TouchableOpacity>
                {inDeck > 0 && (
                  <TouchableOpacity onPress={() => removeFromDeck(card.id)} style={[styles.poolBtn, { backgroundColor: '#c0392b' }]}>
                    <Text style={styles.poolBtnText}>－</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}

        {available.length === 0 && (
          <Text style={[styles.noCards, { color: t.textMuted, fontFamily: t.font }]}>
            No cards match the current filters
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabsRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  tab: {
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 6,
  },
  tabText: {
    fontWeight: '700',
    fontSize: 13,
  },
  newDeckRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
    alignItems: 'center',
  },
  newDeckInput: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 8,
    padding: 8,
    fontSize: 13,
  },
  newDeckBtn: {
    flexShrink: 0,
  },
  deckStats: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  deckName: {
    fontWeight: '800',
    fontSize: 15,
    marginBottom: 4,
  },
  deckSubtitle: {
    fontSize: 12,
    marginBottom: 6,
  },
  readinessBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  readinessText: {
    fontSize: 11,
    fontWeight: '700',
  },
  curveContainer: {
    flex: 1,
  },
  curveLabel: {
    fontSize: 9,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  curveChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 50,
    gap: 3,
  },
  curveColumn: {
    flex: 1,
    alignItems: 'center',
  },
  curveBarWrap: {
    height: 36,
    justifyContent: 'flex-end',
    width: '100%',
    alignItems: 'center',
  },
  curveBar: {
    width: '85%',
    borderRadius: 3,
  },
  curveCmc: {
    fontSize: 8,
    marginTop: 2,
  },
  deckList: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  deckListTitle: {
    fontWeight: '800',
    fontSize: 13,
    marginBottom: 8,
  },
  deckListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    borderBottomWidth: 1,
    gap: 6,
  },
  deckListName: {
    flex: 1,
    fontSize: 12,
  },
  deckListQty: {
    fontWeight: '800',
    fontSize: 12,
  },
  removeBtn: {
    color: '#e74c3c',
    fontSize: 16,
    paddingHorizontal: 4,
  },
  poolLabel: {
    fontSize: 11,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
  },
  searchInput: {
    borderWidth: 2,
    borderRadius: 8,
    padding: 9,
    fontSize: 13,
  },
  poolRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  inDeckNote: {
    fontSize: 10,
    marginTop: 3,
    fontWeight: '700',
  },
  poolBtns: {
    gap: 4,
    justifyContent: 'center',
  },
  poolBtn: {
    width: 30,
    height: 30,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  noCards: {
    textAlign: 'center',
    padding: 20,
    fontSize: 13,
  },
});
