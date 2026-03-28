import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import SectionHeader from '../components/SectionHeader';
import { THEMES } from '../constants/themes';

const GEM_TASKS = [
  ['⚔️', 'Win a duel vs AI', '100 gems'],
  ['📷', 'Scan 10 cards', '50 gems'],
  ['🃏', 'Build a complete 60-card deck', '75 gems'],
  ['🏆', 'Win on Advanced difficulty', '200 gems'],
];

export default function ThemeShop({ currentTheme, setCurrentTheme, gems, setGems, t }) {
  const handleUnlockOrApply = (key, theme) => {
    if (currentTheme === key) return;
    if (theme.locked) {
      if (gems >= theme.cost) {
        setGems(g => g - theme.cost);
        setCurrentTheme(key);
      }
    } else {
      setCurrentTheme(key);
    }
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <SectionHeader icon="🎨" title="Theme Shop" subtitle={`${gems} ✨ Gems available`} t={t} />

      {/* Theme Grid */}
      {Object.entries(THEMES).map(([key, theme]) => {
        const isActive = currentTheme === key;
        const canAfford = gems >= theme.cost;
        return (
          <View
            key={key}
            style={[
              styles.themeCard,
              { backgroundColor: theme.surface, borderColor: isActive ? theme.gold : theme.border, borderWidth: isActive ? 3 : 2 },
              isActive && { shadowColor: theme.gold, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
            ]}
          >
            {/* Preview Header */}
            <LinearGradient colors={theme.headerBg} style={styles.themePreview}>
              <Text style={styles.themeEmoji}>{theme.emoji}</Text>
              <Text style={[styles.themeName, { color: theme.goldLight, fontFamily: theme.font }]}>{theme.name}</Text>
              {/* Color swatches */}
              <View style={styles.swatchRow}>
                {[theme.accent, theme.gold, theme.border, theme.text].map((c, i) => (
                  <View key={i} style={[styles.swatch, { backgroundColor: c, borderColor: theme.borderLight }]} />
                ))}
              </View>
            </LinearGradient>

            {/* Action Area */}
            <View style={[styles.themeActions, { backgroundColor: theme.surface }]}>
              {isActive ? (
                <View style={[styles.activeLabel, { backgroundColor: theme.gold }]}>
                  <Text style={[styles.activeLabelText, { color: theme.navBg, fontFamily: theme.font }]}>✓ Active Theme</Text>
                </View>
              ) : theme.locked ? (
                <TouchableOpacity
                  onPress={() => handleUnlockOrApply(key, theme)}
                  disabled={!canAfford}
                  style={[styles.unlockBtn, { backgroundColor: canAfford ? theme.accent : '#555', opacity: canAfford ? 1 : 0.6 }]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.unlockBtnText, { fontFamily: theme.font }]}>
                    🔒 Unlock for {theme.cost} Gems
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => handleUnlockOrApply(key, theme)}
                  style={[styles.applyBtn, { backgroundColor: theme.navBg }]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.applyBtnText, { color: theme.gold, fontFamily: theme.font }]}>Apply Theme</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        );
      })}

      {/* Earn Gems Section */}
      <View style={[styles.earnPanel, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Text style={[styles.earnTitle, { color: t.text, fontFamily: t.font }]}>💎 Earn Gems</Text>
        {GEM_TASKS.map(([emoji, task, reward]) => (
          <View key={task} style={[styles.earnRow, { backgroundColor: `${t.gold}10`, borderColor: t.borderLight }]}>
            <Text style={[styles.earnTask, { color: t.text, fontFamily: t.font }]}>{emoji} {task}</Text>
            <Text style={[styles.earnReward, { color: t.gold, fontFamily: t.font }]}>{reward}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  themeCard: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
  },
  themePreview: {
    padding: 24,
    alignItems: 'center',
  },
  themeEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  themeName: {
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 10,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
  },
  themeActions: {
    padding: 12,
  },
  activeLabel: {
    borderRadius: 8,
    padding: 9,
    alignItems: 'center',
  },
  activeLabelText: {
    fontWeight: '800',
    fontSize: 13,
  },
  unlockBtn: {
    borderRadius: 8,
    padding: 9,
    alignItems: 'center',
  },
  unlockBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  applyBtn: {
    borderRadius: 8,
    padding: 9,
    alignItems: 'center',
  },
  applyBtnText: {
    fontWeight: '700',
    fontSize: 13,
  },
  earnPanel: {
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    marginTop: 4,
  },
  earnTitle: {
    fontWeight: '800',
    fontSize: 15,
    marginBottom: 12,
  },
  earnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  earnTask: {
    fontSize: 13,
    flex: 1,
  },
  earnReward: {
    fontWeight: '800',
    fontSize: 13,
    marginLeft: 8,
  },
});
