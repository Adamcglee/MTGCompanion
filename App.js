import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { THEMES } from './src/constants/themes';
import { loadAppState, saveCollection, saveDecks, saveGems, saveTheme } from './src/utils/storage';

import ScannerModule from './src/modules/ScannerModule';
import CollectionModule from './src/modules/CollectionModule';
import DeckBuilderModule from './src/modules/DeckBuilderModule';
import BattleModule from './src/modules/BattleModule';
import AuditorModule from './src/modules/AuditorModule';
import ThemeShop from './src/modules/ThemeShop';

const TABS = [
  { id: 'scanner',    icon: '📷', label: 'Scanner' },
  { id: 'collection', icon: '📦', label: 'Cards' },
  { id: 'deck',       icon: '🃏', label: 'Decks' },
  { id: 'battle',     icon: '⚔️', label: 'Battle' },
  { id: 'auditor',    icon: '🔍', label: 'Auditor' },
  { id: 'shop',       icon: '🎨', label: 'Themes' },
];

export default function App() {
  const [themeKey, setThemeKey] = useState('parchment');
  const [tab, setTab] = useState('scanner');
  const [collection, setCollection] = useState(null);
  const [decks, setDecks] = useState(null);
  const [gems, setGems] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load persisted state on mount
  useEffect(() => {
    loadAppState().then(state => {
      if (state) {
        setCollection(state.collection);
        setDecks(state.decks);
        setGems(state.gems);
        setThemeKey(state.theme);
      }
      setLoading(false);
    });
  }, []);

  // Auto-save on state changes
  useEffect(() => { if (collection !== null) saveCollection(collection); }, [collection]);
  useEffect(() => { if (decks !== null) saveDecks(decks); }, [decks]);
  useEffect(() => { if (gems !== null) saveGems(gems); }, [gems]);
  useEffect(() => { saveTheme(themeKey); }, [themeKey]);

  const t = THEMES[themeKey] || THEMES.parchment;
  const totalCards = collection ? Object.values(collection).reduce((s, v) => s + v, 0) : 0;

  if (loading || collection === null) {
    return (
      <View style={[styles.loadingScreen, { backgroundColor: '#2c1810' }]}>
        <Text style={styles.loadingIcon}>⚔️</Text>
        <Text style={styles.loadingText}>MTG Companion</Text>
        <ActivityIndicator color="#c9a84c" style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={t.navBg} />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: t.navBg }]}>
        {/* Header */}
        <LinearGradient colors={t.headerBg} style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: t.goldLight, fontFamily: t.font }]}>
              ⚔️ MTG Companion
            </Text>
            <Text style={[styles.headerSubtitle, { color: t.textMuted, fontFamily: t.font }]}>
              {totalCards} cards · {gems} ✨ gems
            </Text>
          </View>
          <View style={[styles.themeTag, { backgroundColor: `${t.gold}22`, borderColor: t.gold }]}>
            <Text style={[styles.themeTagText, { color: t.gold, fontFamily: t.font }]}>
              {t.emoji} {t.name}
            </Text>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={[styles.content, { backgroundColor: t.bg }]}>
          {tab === 'scanner' && (
            <ScannerModule collection={collection} setCollection={setCollection} t={t} />
          )}
          {tab === 'collection' && (
            <CollectionModule collection={collection} setCollection={setCollection} t={t} />
          )}
          {tab === 'deck' && (
            <DeckBuilderModule collection={collection} decks={decks} setDecks={setDecks} t={t} />
          )}
          {tab === 'battle' && (
            <BattleModule decks={decks} t={t} />
          )}
          {tab === 'auditor' && (
            <AuditorModule collection={collection} t={t} />
          )}
          {tab === 'shop' && (
            <ThemeShop
              currentTheme={themeKey}
              setCurrentTheme={setThemeKey}
              gems={gems}
              setGems={setGems}
              t={t}
            />
          )}
        </View>

        {/* Bottom Navigation */}
        <View style={[styles.bottomNav, { backgroundColor: t.navBg, borderTopColor: t.border }]}>
          {TABS.map(tabItem => {
            const isActive = tab === tabItem.id;
            return (
              <TouchableOpacity
                key={tabItem.id}
                onPress={() => setTab(tabItem.id)}
                style={[styles.navTab, { borderTopColor: isActive ? t.navActive : 'transparent' }]}
                activeOpacity={0.7}
              >
                <Text style={styles.navIcon}>{tabItem.icon}</Text>
                <Text style={[
                  styles.navLabel,
                  { color: isActive ? t.navActive : t.navText, fontFamily: t.font },
                ]}>
                  {tabItem.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  loadingText: {
    color: '#c9a84c',
    fontSize: 24,
    fontWeight: '800',
    fontFamily: 'serif',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 10,
    marginTop: 2,
  },
  themeTag: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  themeTagText: {
    fontWeight: '800',
    fontSize: 12,
  },
  content: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingBottom: 6,
    borderTopWidth: 2,
  },
  navIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
});
