import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLOR_CARD_STYLES, RARITY_COLOR } from '../constants/cards';

export default function CardChip({ card, qty, onPress, selected, compact = false, t }) {
  const cs = COLOR_CARD_STYLES[card.color] || COLOR_CARD_STYLES.C;

  const content = (
    <View style={[
      styles.container,
      { backgroundColor: cs.bg, borderColor: selected ? t.gold : cs.border },
      selected && { borderWidth: 2.5 },
      t.shadow,
    ]}>
      <View style={styles.row}>
        <Text style={[styles.name, { color: cs.text, fontFamily: t.font, fontSize: compact ? 12 : 13 }]} numberOfLines={1}>
          {card.name}
        </Text>
        {qty !== undefined && (
          <View style={[styles.badge, { backgroundColor: cs.badge }]}>
            <Text style={styles.badgeText}>×{qty}</Text>
          </View>
        )}
      </View>
      {!compact && (
        <>
          <Text style={[styles.cardType, { color: cs.text, fontFamily: t.font }]} numberOfLines={1}>
            {card.type}
          </Text>
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: cs.text, fontFamily: t.font }]}>{card.mc || '—'}</Text>
            {card.p !== null && (
              <Text style={[styles.pt, { color: cs.badge, fontFamily: t.font }]}>{card.p}/{card.t}</Text>
            )}
            <Text style={[styles.rarity, { color: RARITY_COLOR[card.rarity] }]}>{card.rarity}</Text>
          </View>
          {!!card.text && (
            <Text style={[styles.cardText, { color: cs.text, fontFamily: t.font }]} numberOfLines={2}>
              {card.text}
            </Text>
          )}
        </>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    borderRadius: 10,
    padding: 11,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 4,
  },
  name: {
    fontWeight: '800',
    flex: 1,
    lineHeight: 16,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 1,
    flexShrink: 0,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  cardType: {
    fontSize: 11,
    opacity: 0.7,
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },
  footerText: {
    fontSize: 11,
  },
  pt: {
    fontSize: 12,
    fontWeight: '700',
  },
  rarity: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardText: {
    fontSize: 10,
    opacity: 0.65,
    marginTop: 4,
    lineHeight: 14,
    fontStyle: 'italic',
  },
});
