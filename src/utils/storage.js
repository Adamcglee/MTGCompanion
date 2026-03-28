import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  COLLECTION: '@mtg_collection',
  DECKS: '@mtg_decks',
  GEMS: '@mtg_gems',
  THEME: '@mtg_theme',
};

export async function loadAppState() {
  try {
    const [collection, decks, gems, theme] = await Promise.all([
      AsyncStorage.getItem(KEYS.COLLECTION),
      AsyncStorage.getItem(KEYS.DECKS),
      AsyncStorage.getItem(KEYS.GEMS),
      AsyncStorage.getItem(KEYS.THEME),
    ]);
    return {
      collection: collection ? JSON.parse(collection) : {
        1:2,2:3,3:2,4:1,5:3,6:8,7:2,8:2,9:2,11:3,14:2,15:3,16:2,17:3,
        19:6,21:4,23:3,24:4,25:2,26:8,28:4,29:2,30:3,32:2,33:6,36:2,
      },
      decks: decks ? JSON.parse(decks) : [
        { name: 'Main Deck', cards: { 21:4,23:3,24:2,26:8,15:3,16:2,17:2,25:2,28:4,29:2 } },
      ],
      gems: gems ? JSON.parse(gems) : 350,
      theme: theme || 'parchment',
    };
  } catch {
    return null;
  }
}

export async function saveCollection(collection) {
  await AsyncStorage.setItem(KEYS.COLLECTION, JSON.stringify(collection));
}

export async function saveDecks(decks) {
  await AsyncStorage.setItem(KEYS.DECKS, JSON.stringify(decks));
}

export async function saveGems(gems) {
  await AsyncStorage.setItem(KEYS.GEMS, JSON.stringify(gems));
}

export async function saveTheme(theme) {
  await AsyncStorage.setItem(KEYS.THEME, theme);
}
