import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import SectionHeader from '../components/SectionHeader';
import MiniGameCard from '../components/MiniGameCard';
import Btn from '../components/Btn';
import { callClaude } from '../utils/api';
import { ALL_CARDS } from '../constants/cards';

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'adaptive'];

export default function BattleModule({ decks, t }) {
  const [difficulty, setDifficulty] = useState('intermediate');
  const [tutorialMode, setTutorialMode] = useState(false);
  const [gameState, setGameState] = useState(null);
  const [log, setLog] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [phase, setPhase] = useState('main');
  const [selectedCard, setSelectedCard] = useState(null);
  const [selectedAttacker, setSelectedAttacker] = useState(null);
  const [tutorialTip, setTutorialTip] = useState('');
  const [loadingTip, setLoadingTip] = useState(false);
  const logScrollRef = useRef(null);

  const activeDeck = decks[0];
  const deckList = Object.entries(activeDeck?.cards || {}).flatMap(([id, qty]) => {
    const card = ALL_CARDS.find(c => c.id === Number(id));
    return card ? Array(qty).fill(null).map((_, i) => ({ ...card, uid: `${id}-${i}` })) : [];
  });

  useEffect(() => {
    if (logScrollRef.current) {
      logScrollRef.current.scrollToEnd({ animated: true });
    }
  }, [log]);

  const addLog = (who, text) => setLog(prev => [...prev, { who, text }]);

  const initGame = () => {
    const shuffle = a => [...a].sort(() => Math.random() - 0.5);
    const pd = shuffle(deckList);
    const ad = shuffle([...deckList]);
    const ph = pd.splice(0, 7);
    const ah = ad.splice(0, 7);
    setGameState({
      turn: 1,
      activePlayer: 'player',
      player: { life: 20, hand: ph, battlefield: [], graveyard: [], library: pd, mana: 0, maxMana: 1 },
      ai: { life: 20, hand: ah, battlefield: [], graveyard: [], library: ad, mana: 0, maxMana: 1 },
    });
    setLog([{ who: 'system', text: '⚔️ The duel begins! You go first — draw a card to start.' }]);
    setPhase('main');
    setSelectedCard(null);
    setSelectedAttacker(null);
    setTutorialTip('');
  };

  const drawCard = () => {
    if (!gameState || gameState.activePlayer !== 'player') return;
    if (!gameState.player.library.length) { addLog('system', '❌ No cards left in library!'); return; }
    const [drawn, ...rest] = gameState.player.library;
    setGameState(prev => ({ ...prev, player: { ...prev.player, hand: [...prev.player.hand, drawn], library: rest } }));
    addLog('player', `Drew: ${drawn.name}`);
    if (tutorialMode) fetchTip(`drew ${drawn.name}`, drawn.name, gameState);
  };

  const fetchTip = async (action, cardName, gs) => {
    if (!tutorialMode || !gs) return;
    setLoadingTip(true);
    try {
      const tip = await callClaude(
        [{ role: 'user', content: `MTG Tutorial Coach. Player action: "${action}" with ${cardName}. Hand: ${gs.player.hand.map(c => c.name).join(', ')}. Their battlefield: ${gs.player.battlefield.map(c => c.name).join(', ') || 'empty'}. AI battlefield: ${gs.ai.battlefield.map(c => c.name).join(', ') || 'empty'}. Give a single brief coaching tip (max 2 sentences). Be encouraging and specific.` }],
        '',
        200
      );
      setTutorialTip(tip);
    } catch { /* silent fail on tips */ }
    setLoadingTip(false);
  };

  const playCard = (card) => {
    if (!gameState || gameState.activePlayer !== 'player') return;
    if (card.type.includes('Land')) {
      setGameState(prev => ({
        ...prev,
        player: {
          ...prev.player,
          hand: prev.player.hand.filter(c => c.uid !== card.uid),
          battlefield: [...prev.player.battlefield, { ...card, tapped: false }],
          maxMana: prev.player.maxMana + 1,
          mana: prev.player.mana + 1,
        },
      }));
      addLog('player', `🏔️ Played: ${card.name}`);
    } else {
      if (gameState.player.mana < card.cmc) {
        addLog('system', `⚠️ Need ${card.cmc} mana (have ${gameState.player.mana})`);
        return;
      }
      if (card.type.includes('Creature')) {
        setGameState(prev => ({
          ...prev,
          player: {
            ...prev.player,
            hand: prev.player.hand.filter(c => c.uid !== card.uid),
            battlefield: [...prev.player.battlefield, { ...card, tapped: false, sick: true }],
            mana: prev.player.mana - card.cmc,
          },
        }));
        addLog('player', `🐉 Summoned: ${card.name} (${card.p}/${card.t})`);
      } else {
        let aiLifeLoss = 0;
        if (card.text.includes('3 damage')) aiLifeLoss = 3;
        else if (card.text.includes('1 damage')) aiLifeLoss = 1;
        setGameState(prev => ({
          ...prev,
          player: {
            ...prev.player,
            hand: prev.player.hand.filter(c => c.uid !== card.uid),
            graveyard: [...prev.player.graveyard, card],
            mana: prev.player.mana - card.cmc,
          },
          ai: { ...prev.ai, life: prev.ai.life - aiLifeLoss },
        }));
        addLog('player', `✨ Cast: ${card.name}`);
        if (aiLifeLoss) addLog('system', `💥 AI takes ${aiLifeLoss} damage! (${gameState.ai.life - aiLifeLoss} life)`);
      }
    }
    setSelectedCard(null);
    if (tutorialMode) fetchTip('played card', card.name, gameState);
  };

  const declareAttack = (uid) => {
    if (phase !== 'combat') return;
    const c = gameState.player.battlefield.find(x => x.uid === uid);
    if (!c || c.tapped || c.sick) {
      addLog('system', '⚠️ That creature can\'t attack (tapped or summoning sickness)');
      return;
    }
    setSelectedAttacker(s => (s === uid ? null : uid));
  };

  const resolveAttack = () => {
    if (!selectedAttacker || !gameState) return;
    const atk = gameState.player.battlefield.find(c => c.uid === selectedAttacker);
    if (!atk) return;
    const blockers = gameState.ai.battlefield.filter(c => c.type.includes('Creature') && !c.tapped);
    let msg = `⚔️ ${atk.name} (${atk.p}/${atk.t}) attacks!`;
    let newAiBf = [...gameState.ai.battlefield];
    let newPBf = [...gameState.player.battlefield];
    let aiLife = gameState.ai.life;

    if (blockers.length > 0 && Math.random() > 0.4) {
      const blocker = blockers[Math.floor(Math.random() * blockers.length)];
      msg += ` 🛡️ Blocked by ${blocker.name}`;
      if (atk.p >= blocker.t) { newAiBf = newAiBf.filter(c => c.uid !== blocker.uid); msg += ' — blocker destroyed!'; }
      if (blocker.p >= atk.t) { newPBf = newPBf.filter(c => c.uid !== atk.uid); msg += ' — attacker destroyed!'; }
      else newPBf = newPBf.map(c => (c.uid === atk.uid ? { ...c, tapped: true } : c));
    } else {
      aiLife -= atk.p;
      newPBf = newPBf.map(c => (c.uid === atk.uid ? { ...c, tapped: true } : c));
      msg += ` 💥 Unblocked! AI takes ${atk.p} damage. (${aiLife} life)`;
    }

    setGameState(prev => ({
      ...prev,
      player: { ...prev.player, battlefield: newPBf },
      ai: { ...prev.ai, life: aiLife, battlefield: newAiBf },
    }));
    addLog('player', msg);
    setSelectedAttacker(null);
    if (aiLife <= 0) addLog('system', '🏆 YOU WIN! The AI has been defeated!');
  };

  const endTurn = async () => {
    if (!gameState || thinking) return;
    addLog('player', '⏩ End turn');
    setThinking(true);
    setPhase('main');
    setSelectedCard(null);
    setSelectedAttacker(null);

    const diff = { beginner: 0.3, intermediate: 0.6, advanced: 0.9, adaptive: 0.7 }[difficulty] || 0.6;
    const aiMana = Math.min(gameState.turn + 1, 8);
    const gs = gameState;

    const sysPrompt = difficulty === 'beginner'
      ? 'You play MTG poorly. Make suboptimal decisions. Be brief.'
      : difficulty === 'advanced'
      ? 'You are an expert MTG player. Make optimal decisions. Be tactical.'
      : 'You are a solid MTG player making good but not perfect decisions.';

    const aiPrompt = `${sysPrompt}
Turn ${gs.turn + 1}. Your life: ${gs.ai.life}. Opponent life: ${gs.player.life}.
Your hand: ${gs.ai.hand.map(c => `${c.name}(CMC:${c.cmc})`).join(',') || 'empty'}
Your battlefield: ${gs.ai.battlefield.filter(c => c.type.includes('Creature')).map(c => `${c.name}(${c.p}/${c.t})`).join(',') || 'empty'}
Opponent battlefield: ${gs.player.battlefield.filter(c => c.type.includes('Creature')).map(c => `${c.name}(${c.p}/${c.t})`).join(',') || 'empty'}
Your mana: ${aiMana}
Describe your turn in 2-3 concise dramatic sentences.`;

    try {
      const aiNarration = await callClaude([{ role: 'user', content: aiPrompt }], '', 300);

      let newAiHand = [...gs.ai.hand];
      let newAiBf = [...gs.ai.battlefield].map(c => ({ ...c, tapped: false, sick: false }));
      let playerLife = gs.player.life;
      let newPBf = [...gs.player.battlefield].map(c => ({ ...c, sick: false }));
      let spent = 0;

      // AI plays a land
      const li = newAiHand.findIndex(c => c.type.includes('Land'));
      if (li >= 0) { newAiBf.push({ ...newAiHand[li], tapped: false, sick: false }); newAiHand.splice(li, 1); }

      // AI plays a creature
      for (let i = newAiHand.length - 1; i >= 0; i--) {
        const c = newAiHand[i];
        if (spent + c.cmc <= aiMana && c.type.includes('Creature') && Math.random() < diff) {
          newAiBf.push({ ...c, tapped: false, sick: false });
          newAiHand.splice(i, 1);
          spent += c.cmc;
          break;
        }
      }

      // AI attacks
      if (Math.random() < diff) {
        const attackers = newAiBf.filter(c => c.type.includes('Creature') && !c.tapped && !c.sick);
        let dmg = 0;
        attackers.forEach(a => {
          const canBlock = newPBf.filter(c => c.type.includes('Creature') && !c.tapped);
          if (canBlock.length === 0 || Math.random() > 0.4) dmg += a.p;
        });
        if (dmg > 0) {
          playerLife -= dmg;
          newAiBf = newAiBf.map(c => (c.type.includes('Creature') ? { ...c, tapped: true } : c));
        }
      }

      // AI draws
      let newAiLib = [...gs.ai.library];
      if (newAiLib.length > 0) newAiHand.push(newAiLib.shift());

      setGameState(prev => ({
        ...prev,
        turn: prev.turn + 1,
        activePlayer: 'player',
        player: { ...prev.player, battlefield: newPBf, mana: prev.player.maxMana, life: playerLife },
        ai: { ...prev.ai, hand: newAiHand, battlefield: newAiBf, library: newAiLib },
      }));

      addLog('ai', `🤖 ${aiNarration}`);
      if (playerLife < gs.player.life) addLog('system', `💥 You took ${gs.player.life - playerLife} damage! (${playerLife} life)`);
      if (playerLife <= 0) addLog('system', '💀 YOU LOSE! The AI has defeated you.');
      addLog('system', '🔄 Your turn! Draw a card to begin.');

      if (tutorialMode) {
        try {
          const tip = await callClaude(
            [{ role: 'user', content: `MTG Tutorial. After AI's turn, coach the player. Hand: ${gs.player.hand.map(c => c.name).join(',')}. Their battlefield: ${newPBf.map(c => c.name).join(',') || 'empty'}. AI battlefield: ${newAiBf.filter(c => c.type.includes('Creature')).map(c => c.name).join(',') || 'empty'}. Player life: ${playerLife}. Give a 2-sentence strategic coaching tip for their upcoming turn.` }],
            '',
            200
          );
          setTutorialTip(tip);
        } catch { /* ignore tip errors */ }
      }
    } catch {
      addLog('ai', '🤖 The AI makes its move...');
      addLog('system', '🔄 Your turn!');
    }

    setThinking(false);
  };

  // Empty deck state
  if (!deckList.length) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyIcon}>🃏</Text>
        <Text style={[styles.emptyTitle, { color: t.text, fontFamily: t.font }]}>Build a Deck First</Text>
        <Text style={[styles.emptyHint, { color: t.textMuted, fontFamily: t.font }]}>
          Go to Deck Builder and add cards to your first deck (minimum 20)
        </Text>
      </View>
    );
  }

  // Pre-game setup
  if (!gameState) {
    return (
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <SectionHeader icon="⚔️" title="AI Battle" subtitle="Challenge the AI opponent" t={t} />
        <LinearGradient colors={t.headerBg} style={[styles.setupCard, { borderColor: t.border }]}>
          <Text style={styles.setupIcon}>⚔️</Text>
          <Text style={[styles.setupTitle, { color: t.goldLight, fontFamily: t.font }]}>Challenge the AI</Text>
          <Text style={[styles.setupSubtitle, { color: t.textMuted, fontFamily: t.font }]}>
            Your deck: {deckList.length} cards ready
          </Text>

          {/* Difficulty */}
          <View style={styles.diffRow}>
            {DIFFICULTIES.map(d => (
              <TouchableOpacity
                key={d}
                onPress={() => setDifficulty(d)}
                style={[
                  styles.diffBtn,
                  {
                    backgroundColor: difficulty === d ? t.gold : 'transparent',
                    borderColor: t.gold,
                  },
                ]}
              >
                <Text style={[styles.diffText, { color: difficulty === d ? t.navBg : t.gold, fontFamily: t.font }]}>
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tutorial Toggle */}
          <View style={styles.tutorialRow}>
            <Text style={[styles.tutorialLabel, { color: t.goldLight, fontFamily: t.font }]}>
              📚 Tutorial Mode (AI coaching)
            </Text>
            <Switch
              value={tutorialMode}
              onValueChange={setTutorialMode}
              trackColor={{ false: t.border, true: t.gold }}
              thumbColor={tutorialMode ? t.navBg : t.textMuted}
            />
          </View>

          <Btn onPress={initGame} style={{ paddingVertical: 14, paddingHorizontal: 36 }} t={t}>
            ⚔️ Begin the Duel
          </Btn>
        </LinearGradient>
      </ScrollView>
    );
  }

  const { player, ai } = gameState;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 10 }}>
        {/* Tutorial Tip */}
        {tutorialMode && (tutorialTip || loadingTip) && (
          <View style={[styles.tipBox, { backgroundColor: `${t.gold}15`, borderColor: t.gold }]}>
            <Text style={[styles.tipLabel, { color: t.gold, fontFamily: t.font }]}>📚 COACH: </Text>
            <Text style={[styles.tipText, { color: t.text, fontFamily: t.font }]}>
              {loadingTip ? 'Analyzing your position...' : tutorialTip}
            </Text>
          </View>
        )}

        {/* Life Totals */}
        <View style={[styles.lifeTotals, { backgroundColor: t.navBg, borderColor: t.border }]}>
          <Text style={[styles.lifeText, { fontFamily: t.font }]}>❤️ You: {player.life}</Text>
          <View style={{ alignItems: 'center' }}>
            <Text style={[styles.turnText, { color: t.textMuted, fontFamily: t.font }]}>Turn {gameState.turn}</Text>
            <Text style={[styles.phaseText, { color: phase === 'combat' ? t.accent : t.gold, fontFamily: t.font }]}>
              {phase.toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.lifeText, { fontFamily: t.font }]}>🤖 AI: {ai.life}</Text>
        </View>

        {/* AI Battlefield */}
        <View style={[styles.battlefield, { backgroundColor: `${t.navBg}cc`, borderColor: t.border }]}>
          <Text style={[styles.fieldLabel, { color: t.textMuted, fontFamily: t.font }]}>
            AI FIELD · {ai.hand.length} in hand · {ai.library.length} in library
          </Text>
          <View style={styles.cardRow}>
            {ai.battlefield.length === 0 ? (
              <Text style={[styles.emptyField, { color: t.textMuted, fontFamily: t.font }]}>Empty battlefield</Text>
            ) : (
              ai.battlefield.map(c => <MiniGameCard key={c.uid} card={c} tapped={c.tapped} t={t} />)
            )}
          </View>
        </View>

        {/* Player Battlefield */}
        <View style={[styles.battlefield, { backgroundColor: `${t.surface}cc`, borderColor: t.border, borderWidth: 2 }]}>
          <Text style={[styles.fieldLabel, { color: t.gold, fontFamily: t.font }]}>
            YOUR FIELD · {player.mana}/{player.maxMana} mana
          </Text>
          <View style={styles.cardRow}>
            {player.battlefield.length === 0 ? (
              <Text style={[styles.emptyField, { color: t.textMuted, fontFamily: t.font }]}>Empty battlefield</Text>
            ) : (
              player.battlefield.map(c => (
                <MiniGameCard
                  key={c.uid}
                  card={c}
                  tapped={c.tapped}
                  highlight={selectedAttacker === c.uid}
                  onPress={phase === 'combat' ? () => declareAttack(c.uid) : undefined}
                  t={t}
                />
              ))
            )}
          </View>
        </View>

        {/* Hand */}
        <View style={[styles.handArea, { backgroundColor: t.surface, borderColor: `${t.gold}55` }]}>
          <Text style={[styles.fieldLabel, { color: t.textMuted, fontFamily: t.font }]}>
            YOUR HAND ({player.hand.length})
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.cardRow}>
              {player.hand.map(c => (
                <MiniGameCard
                  key={c.uid}
                  card={c}
                  highlight={selectedCard?.uid === c.uid}
                  onPress={() => setSelectedCard(selectedCard?.uid === c.uid ? null : c)}
                  t={t}
                />
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Btn onPress={drawCard} disabled={thinking || gameState.activePlayer !== 'player'} t={t} style={styles.actionBtn}>
            📥 Draw
          </Btn>
          <Btn
            onPress={() => selectedCard && playCard(selectedCard)}
            disabled={!selectedCard || thinking}
            t={t}
            style={[styles.actionBtn, { flex: 1 }]}
          >
            ✨ {selectedCard ? `Play ${selectedCard.name.split(' ')[0]}` : 'Play Card'}
          </Btn>
        </View>
        <View style={styles.actionRow}>
          <Btn
            onPress={() => setPhase(p => (p === 'combat' ? 'main' : 'combat'))}
            variant="secondary"
            t={t}
            style={[styles.actionBtn, { flex: 1, backgroundColor: phase === 'combat' ? '#c0392b' : undefined }]}
          >
            ⚔️ {phase === 'combat' ? 'Exit Combat' : 'Attack'}
          </Btn>
          {selectedAttacker && (
            <Btn onPress={resolveAttack} t={t} style={[styles.actionBtn, { backgroundColor: '#c0392b' }]}>
              🗡️ Strike!
            </Btn>
          )}
          <Btn onPress={endTurn} disabled={thinking} variant="secondary" t={t} style={styles.actionBtn}>
            {thinking ? '⏳...' : '⏩ End Turn'}
          </Btn>
          <Btn onPress={initGame} variant="ghost" t={t} style={styles.actionBtn}>🔄</Btn>
        </View>

        {thinking && (
          <View style={styles.thinkingRow}>
            <ActivityIndicator color={t.gold} size="small" />
            <Text style={[styles.thinkingText, { color: t.gold, fontFamily: t.font }]}>AI is deliberating...</Text>
          </View>
        )}
      </ScrollView>

      {/* Battle Log */}
      <View style={[styles.logContainer, { backgroundColor: t.navBg, borderColor: t.border }]}>
        <Text style={[styles.logTitle, { color: t.goldLight, fontFamily: t.font }]}>⚔️ Battle Log</Text>
        <ScrollView ref={logScrollRef} style={styles.logScroll} onContentSizeChange={() => logScrollRef.current?.scrollToEnd()}>
          {log.map((e, i) => (
            <View
              key={i}
              style={[
                styles.logEntry,
                {
                  backgroundColor: e.who === 'system' ? '#ffffff08' : e.who === 'ai' ? `${t.accent}22` : `${t.gold}15`,
                  borderLeftColor: e.who === 'system' ? t.textMuted : e.who === 'ai' ? t.accent : t.gold,
                },
              ]}
            >
              <Text style={[styles.logText, { color: e.who === 'system' ? t.textMuted : e.who === 'ai' ? t.accentLight : t.goldLight, fontFamily: t.font }]}>
                {e.text}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  emptyHint: { fontSize: 14, marginTop: 8, textAlign: 'center', lineHeight: 20 },
  setupCard: { borderRadius: 16, padding: 40, alignItems: 'center', borderWidth: 2 },
  setupIcon: { fontSize: 64, marginBottom: 16 },
  setupTitle: { fontSize: 26, fontWeight: '800', marginBottom: 8 },
  setupSubtitle: { fontSize: 15, marginBottom: 24 },
  diffRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 20 },
  diffBtn: { borderWidth: 2, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  diffText: { fontWeight: '700', fontSize: 13, textTransform: 'capitalize' },
  tutorialRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  tutorialLabel: { fontSize: 14, fontWeight: '600' },
  tipBox: { borderWidth: 2, borderRadius: 10, padding: 10, marginBottom: 10, flexDirection: 'row' },
  tipLabel: { fontWeight: '800', fontSize: 12 },
  tipText: { fontSize: 12, flex: 1, lineHeight: 17 },
  lifeTotals: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1 },
  lifeText: { color: '#e74c3c', fontWeight: '800', fontSize: 15 },
  turnText: { fontSize: 11 },
  phaseText: { fontSize: 12, fontWeight: '800' },
  battlefield: { borderWidth: 1, borderRadius: 8, padding: 8, marginBottom: 8, minHeight: 80 },
  handArea: { borderWidth: 2, borderRadius: 8, padding: 8, marginBottom: 10 },
  fieldLabel: { fontSize: 10, letterSpacing: 0.5, marginBottom: 6 },
  cardRow: { flexDirection: 'row', flexWrap: 'wrap' },
  emptyField: { fontSize: 12, paddingVertical: 8 },
  actionRow: { flexDirection: 'row', gap: 6, marginBottom: 6, flexWrap: 'wrap' },
  actionBtn: { flexShrink: 0 },
  thinkingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8 },
  thinkingText: { fontSize: 12, fontWeight: '700' },
  logContainer: { height: 160, borderTopWidth: 2, borderRadius: 10, padding: 10, margin: 0 },
  logTitle: { fontWeight: '800', fontSize: 12, marginBottom: 6 },
  logScroll: { flex: 1 },
  logEntry: { marginBottom: 4, padding: 5, borderRadius: 4, borderLeftWidth: 3 },
  logText: { fontSize: 11, lineHeight: 15 },
});
