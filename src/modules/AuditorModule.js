import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator,
} from 'react-native';
import SectionHeader from '../components/SectionHeader';
import Btn from '../components/Btn';
import { callClaude } from '../utils/api';
import { ALL_CARDS, COLOR_CARD_STYLES } from '../constants/cards';

const PLAYSTYLES = [
  { id: 'aggro',   emoji: '⚡',  name: 'Aggro',    desc: 'Fast, overwhelming pressure' },
  { id: 'control', emoji: '🛡️', name: 'Control',   desc: 'Counter, remove, dominate' },
  { id: 'midrange',emoji: '⚖️', name: 'Midrange',  desc: 'Flexible, value-driven' },
  { id: 'combo',   emoji: '🔗', name: 'Combo',     desc: 'Synergy-based win conditions' },
  { id: 'best',    emoji: '🏆', name: 'Best Overall', desc: 'Optimal with your collection' },
];

export default function AuditorModule({ collection, t }) {
  const [playstyle, setPlaystyle] = useState('aggro');
  const [customMode, setCustomMode] = useState(false);
  const [customStyle, setCustomStyle] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const totalCards = Object.keys(collection).length;
  const cardList = ALL_CARDS.filter(c => collection[c.id])
    .map(c => `${collection[c.id]}x ${c.name} (${c.type}, CMC:${c.cmc}, ${c.color}${c.p !== null ? `, ${c.p}/${c.t}` : ''})`)
    .join('\n');

  const runAudit = async () => {
    if (!totalCards) return;
    setAnalyzing(true);
    setResult(null);

    const style = customMode && customStyle ? customStyle : playstyle;
    const prompt = `You are an expert Magic: The Gathering deck builder and analyst.

The player's collection:
${cardList}

Task: Build the optimal ${style === 'best' ? 'overall competitive' : style} deck from ONLY the cards listed above.

Respond in this exact JSON format:
{
  "deckName": "Creative deck name",
  "strategy": "2-3 sentence strategy overview",
  "deck": [{"name":"Card Name","qty":2,"reason":"why included"}],
  "manaCurveNote": "Note about the mana curve",
  "winCondition": "How this deck wins",
  "weaknesses": "Main vulnerabilities",
  "sideboard": ["Card Name (qty)", "...up to 5"],
  "tips": ["Tip 1","Tip 2","Tip 3"],
  "powerLevel": 7,
  "grade": "B+"
}

Only use cards from the collection. Total deck should be 20-60 cards. Include lands. Be specific and strategic.`;

    try {
      const raw = await callClaude([{ role: 'user', content: prompt }], '', 1500);
      const clean = raw.replace(/```json|```/g, '').trim();
      setResult(JSON.parse(clean));
    } catch (e) {
      setResult({ error: `Analysis failed: ${e.message}` });
    }
    setAnalyzing(false);
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <SectionHeader icon="🔍" title="Deck Auditor" subtitle="AI-powered deck optimization from your collection" t={t} />

      {totalCards === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={[styles.emptyTitle, { color: t.textMuted, fontFamily: t.font }]}>Add cards to your collection first</Text>
        </View>
      ) : (
        <>
          {/* Playstyle Selector */}
          <View style={[styles.panel, { backgroundColor: t.surface, borderColor: t.border }]}>
            <Text style={[styles.panelTitle, { color: t.text, fontFamily: t.font }]}>Select Playstyle</Text>
            <View style={styles.styleGrid}>
              {PLAYSTYLES.map(p => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => { setPlaystyle(p.id); setCustomMode(false); }}
                  style={[
                    styles.styleBtn,
                    {
                      backgroundColor: playstyle === p.id && !customMode ? t.gold : 'transparent',
                      borderColor: t.gold,
                    },
                  ]}
                  activeOpacity={0.8}
                >
                  <Text style={styles.styleBtnEmoji}>{p.emoji}</Text>
                  <Text style={[styles.styleBtnName, { color: playstyle === p.id && !customMode ? t.navBg : t.gold, fontFamily: t.font }]}>
                    {p.name}
                  </Text>
                  <Text style={[styles.styleBtnDesc, { color: playstyle === p.id && !customMode ? t.navBg : t.textMuted, fontFamily: t.font }]}>
                    {p.desc}
                  </Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => { setCustomMode(true); setPlaystyle(''); }}
                style={[
                  styles.styleBtn,
                  { backgroundColor: customMode ? t.gold : 'transparent', borderColor: t.gold, borderStyle: 'dashed' },
                ]}
                activeOpacity={0.8}
              >
                <Text style={styles.styleBtnEmoji}>✨</Text>
                <Text style={[styles.styleBtnName, { color: customMode ? t.navBg : t.gold, fontFamily: t.font }]}>Custom</Text>
              </TouchableOpacity>
            </View>

            {customMode && (
              <TextInput
                value={customStyle}
                onChangeText={setCustomStyle}
                placeholder='Describe your playstyle, e.g. "token swarm with sacrifice synergies"'
                placeholderTextColor={t.textMuted}
                multiline
                style={[styles.customInput, { backgroundColor: t.card, borderColor: t.gold, color: t.text, fontFamily: t.font }]}
              />
            )}

            <View style={styles.analyzeRow}>
              <Text style={[styles.collectionNote, { color: t.textMuted, fontFamily: t.font }]}>
                {totalCards} unique · {Object.values(collection).reduce((a, b) => a + b, 0)} total
              </Text>
              <Btn
                onPress={runAudit}
                disabled={analyzing || (customMode && !customStyle)}
                t={t}
                style={styles.analyzeBtn}
              >
                {analyzing ? '⏳ Analyzing...' : '🔍 Analyze & Build Deck'}
              </Btn>
            </View>
          </View>

          {/* Loading */}
          {analyzing && (
            <View style={[styles.loadingPanel, { backgroundColor: t.surface, borderColor: t.border }]}>
              <ActivityIndicator color={t.gold} size="large" style={{ marginBottom: 12 }} />
              <Text style={[styles.loadingTitle, { color: t.gold, fontFamily: t.font }]}>Consulting the arcane archives...</Text>
              <Text style={[styles.loadingSubtitle, { color: t.textMuted, fontFamily: t.font }]}>Building optimal deck for your collection</Text>
            </View>
          )}

          {/* Error */}
          {result?.error && (
            <View style={[styles.errorPanel, { borderColor: '#c0392b' }]}>
              <Text style={[styles.errorText, { fontFamily: t.font }]}>{result.error}</Text>
            </View>
          )}

          {/* Results */}
          {result && !result.error && (
            <View style={[styles.resultsPanel, { backgroundColor: t.surface, borderColor: t.gold }]}>
              {/* Header */}
              <View style={styles.resultsHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.deckName, { color: t.gold, fontFamily: t.font }]}>{result.deckName}</Text>
                  <Text style={[styles.strategy, { color: t.textMuted, fontFamily: t.font }]}>{result.strategy}</Text>
                </View>
                <View style={styles.scoreRow}>
                  <View style={[styles.scoreBadge, { backgroundColor: t.navBg }]}>
                    <Text style={[styles.scoreLabel, { color: t.textMuted, fontFamily: t.font }]}>POWER</Text>
                    <Text style={[styles.scoreValue, { color: t.gold, fontFamily: t.font }]}>{result.powerLevel}/10</Text>
                  </View>
                  <View style={[styles.scoreBadge, { backgroundColor: t.navBg }]}>
                    <Text style={[styles.scoreLabel, { color: t.textMuted, fontFamily: t.font }]}>GRADE</Text>
                    <Text style={[styles.scoreValue, { color: t.gold, fontFamily: t.font }]}>{result.grade}</Text>
                  </View>
                </View>
              </View>

              {/* Win Condition & Weakness */}
              <View style={styles.winRow}>
                <View style={[styles.winBox, { backgroundColor: `${t.gold}15`, borderColor: t.gold }]}>
                  <Text style={[styles.winLabel, { color: t.gold, fontFamily: t.font }]}>🏆 WIN CONDITION</Text>
                  <Text style={[styles.winText, { color: t.text, fontFamily: t.font }]}>{result.winCondition}</Text>
                </View>
                <View style={[styles.winBox, { backgroundColor: '#c0392b15', borderColor: '#c0392b' }]}>
                  <Text style={[styles.winLabel, { color: '#e74c3c', fontFamily: t.font }]}>⚠️ WEAKNESSES</Text>
                  <Text style={[styles.winText, { color: t.text, fontFamily: t.font }]}>{result.weaknesses}</Text>
                </View>
              </View>

              {/* Deck List */}
              <Text style={[styles.sectionTitle, { color: t.text, fontFamily: t.font }]}>
                📋 Recommended Deck ({result.deck?.reduce((s, c) => s + (c.qty || 0), 0) || 0} cards)
              </Text>
              {result.deck?.map((entry, i) => {
                const card = ALL_CARDS.find(c => c.name === entry.name);
                const cs = card ? COLOR_CARD_STYLES[card.color] || COLOR_CARD_STYLES.C : COLOR_CARD_STYLES.C;
                return (
                  <View key={i} style={[styles.deckEntry, { backgroundColor: cs.bg, borderColor: cs.border }]}>
                    <View style={styles.deckEntryTop}>
                      <Text style={[styles.deckEntryName, { color: cs.text, fontFamily: t.font }]}>{entry.name}</Text>
                      <View style={[styles.deckEntryBadge, { backgroundColor: cs.badge }]}>
                        <Text style={styles.deckEntryQty}>×{entry.qty}</Text>
                      </View>
                    </View>
                    <Text style={[styles.deckEntryReason, { color: cs.text, fontFamily: t.font }]} numberOfLines={2}>
                      {entry.reason}
                    </Text>
                  </View>
                );
              })}

              {/* Tips */}
              <Text style={[styles.sectionTitle, { color: t.text, fontFamily: t.font, marginTop: 16 }]}>💡 Strategy Tips</Text>
              {result.tips?.map((tip, i) => (
                <View key={i} style={[styles.tipCard, { backgroundColor: `${t.gold}10`, borderColor: t.borderLight }]}>
                  <Text style={[styles.tipText, { color: t.text, fontFamily: t.font }]}>{i + 1}. {tip}</Text>
                </View>
              ))}
              {!!result.manaCurveNote && (
                <Text style={[styles.curveNote, { color: t.textMuted, fontFamily: t.font }]}>{result.manaCurveNote}</Text>
              )}

              {/* Sideboard */}
              {result.sideboard?.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: t.text, fontFamily: t.font, marginTop: 16 }]}>🔄 Sideboard</Text>
                  {result.sideboard.map((s, i) => (
                    <Text key={i} style={[styles.sideEntry, { color: t.textMuted, fontFamily: t.font, borderBottomColor: t.borderLight }]}>
                      {s}
                    </Text>
                  ))}
                </>
              )}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingVertical: 50 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16 },
  panel: { borderWidth: 2, borderRadius: 12, padding: 16, marginBottom: 16 },
  panelTitle: { fontWeight: '800', fontSize: 15, marginBottom: 12 },
  styleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  styleBtn: { borderWidth: 2, borderRadius: 9, padding: 10, alignItems: 'center', minWidth: 90, flex: 1 },
  styleBtnEmoji: { fontSize: 20, marginBottom: 2 },
  styleBtnName: { fontWeight: '700', fontSize: 12 },
  styleBtnDesc: { fontSize: 9, textAlign: 'center', marginTop: 2 },
  customInput: { borderWidth: 2, borderRadius: 8, padding: 10, fontSize: 13, minHeight: 60, textAlignVertical: 'top', marginBottom: 12 },
  analyzeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  collectionNote: { fontSize: 13, flex: 1 },
  analyzeBtn: { flexShrink: 0 },
  loadingPanel: { borderWidth: 2, borderRadius: 12, padding: 40, alignItems: 'center', marginBottom: 16 },
  loadingTitle: { fontWeight: '700', fontSize: 15, textAlign: 'center' },
  loadingSubtitle: { fontSize: 13, marginTop: 6, textAlign: 'center' },
  errorPanel: { borderWidth: 2, backgroundColor: '#c0392b22', borderRadius: 10, padding: 16, marginBottom: 16 },
  errorText: { color: '#e74c3c', fontSize: 14 },
  resultsPanel: { borderWidth: 2, borderRadius: 14, padding: 16, marginBottom: 16 },
  resultsHeader: { flexDirection: 'row', gap: 10, marginBottom: 14, flexWrap: 'wrap' },
  deckName: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  strategy: { fontSize: 13, lineHeight: 18 },
  scoreRow: { flexDirection: 'row', gap: 8 },
  scoreBadge: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center' },
  scoreLabel: { fontSize: 9, letterSpacing: 0.5 },
  scoreValue: { fontWeight: '800', fontSize: 18 },
  winRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  winBox: { flex: 1, borderWidth: 1, borderRadius: 8, padding: 10, minWidth: 140 },
  winLabel: { fontWeight: '800', fontSize: 11, marginBottom: 4 },
  winText: { fontSize: 12, lineHeight: 17 },
  sectionTitle: { fontWeight: '800', fontSize: 14, marginBottom: 10 },
  deckEntry: { borderWidth: 1, borderRadius: 8, padding: 9, marginBottom: 6 },
  deckEntryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  deckEntryName: { fontWeight: '800', fontSize: 13, flex: 1 },
  deckEntryBadge: { borderRadius: 5, paddingHorizontal: 7, paddingVertical: 1 },
  deckEntryQty: { color: '#fff', fontSize: 11, fontWeight: '700' },
  deckEntryReason: { fontSize: 11, opacity: 0.7, fontStyle: 'italic' },
  tipCard: { borderWidth: 1, borderRadius: 7, padding: 9, marginBottom: 6 },
  tipText: { fontSize: 12, lineHeight: 17 },
  curveNote: { fontSize: 12, fontStyle: 'italic', marginTop: 6 },
  sideEntry: { fontSize: 12, paddingVertical: 6, borderBottomWidth: 1 },
});
