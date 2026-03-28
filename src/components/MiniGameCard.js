import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLOR_CARD_STYLES } from '../constants/cards';

export default function MiniGameCard({ card, tapped, highlight, onPress, t }) {
  const cs = COLOR_CARD_STYLES[card.color] || COLOR_CARD_STYLES.C;

  const inner = (
    <View style={[
      styles.card,
      { backgroundColor: cs.bg, borderColor: highlight ? t.gold : cs.border },
      tapped && styles.tapped,
      highlight && { borderWidth: 2.5 },
    ]}>
      <Text style={[styles.name, { color: cs.text, fontFamily: t.font }]} numberOfLines={2}>
        {card.name}
      </Text>
      <Text style={[styles.type, { color: cs.text }]} numberOfLines={1}>
        {card.type.split('—')[0].trim()}
      </Text>
      {card.p !== null && (
        <Text style={[styles.pt, { color: cs.badge, fontFamily: t.font }]}>{card.p}/{card.t}</Text>
      )}
      {tapped && <Text style={styles.tappedLabel}>TAPPED</Text>}
      {card.sick && <Text style={styles.sickLabel}>SICK</Text>}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {inner}
      </TouchableOpacity>
    );
  }
  return inner;
}

const styles = StyleSheet.create({
  card: {
    width: 80,
    borderWidth: 2,
    borderRadius: 7,
    padding: 6,
    marginRight: 6,
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  tapped: {
    opacity: 0.75,
    transform: [{ rotate: '8deg' }],
  },
  name: {
    fontWeight: '800',
    fontSize: 10,
    lineHeight: 13,
    marginBottom: 2,
  },
  type: {
    fontSize: 9,
    opacity: 0.65,
    marginBottom: 2,
  },
  pt: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  tappedLabel: {
    fontSize: 8,
    color: '#e74c3c',
    fontWeight: '700',
    marginTop: 2,
  },
  sickLabel: {
    fontSize: 8,
    color: '#e67e22',
    fontWeight: '700',
    marginTop: 2,
  },
});
