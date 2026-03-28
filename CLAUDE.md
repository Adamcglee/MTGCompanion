# MTG Companion — Claude Code Context

## What this project is
A React Native Expo app for Magic: The Gathering. Converted from a React web prototype.
Six tabs: Camera Scanner, Collection Manager, Deck Builder, AI Battle, Deck Auditor, Theme Shop.

## Getting started
```bash
npm install
# Set your API key in src/config.js
npx expo start
```

## Project structure
```
App.js                        # Root: tab navigation, global state, AsyncStorage auto-save
src/
  config.js                   # ANTHROPIC_API_KEY + CLAUDE_MODEL — edit this first
  constants/
    themes.js                 # 4 themes: parchment (default), arcane, dragonfire, elven
    cards.js                  # ALL_CARDS (38 cards), COLOR_CARD_STYLES, RARITY_COLOR, MANA_COLORS
  utils/
    api.js                    # callClaude(messages, system, maxTokens) + callClaudeVision(base64, prompt)
    storage.js                # AsyncStorage helpers: loadAppState(), saveCollection/Decks/Gems/Theme()
  components/
    Btn.js                    # LinearGradient button — props: onPress, variant (primary|secondary|ghost), disabled, t
    CardChip.js               # Card display tile — props: card, qty, onPress, selected, compact, t
    MiniGameCard.js           # Small battle board card — props: card, tapped, highlight, onPress, t
    PickerModal.js            # Native dropdown via modal sheet — props: value, options [{value,label}], onChange, t
    SectionHeader.js          # Section title + gold divider — props: icon, title, subtitle, t
  modules/
    ScannerModule.js          # expo-camera + Claude Vision card identification + manual search
    CollectionModule.js       # Filterable/sortable card grid with qty controls
    DeckBuilderModule.js      # Card pool → deck builder with live mana curve bar chart
    BattleModule.js           # Turn-based AI duel; difficulty levels; optional tutorial coaching
    AuditorModule.js          # Claude-powered deck recommendation from collection
    ThemeShop.js              # Theme preview + unlock with gems
```

## Global state (lives in App.js, passed as props)
| State | Type | Description |
|-------|------|-------------|
| `collection` | `{ [cardId]: qty }` | Cards owned and their counts |
| `decks` | `[{ name, cards: { [cardId]: qty } }]` | Array of named decks |
| `gems` | `number` | Currency for unlocking themes |
| `themeKey` | `string` | Active theme key (`'parchment'` default) |

All four auto-save to AsyncStorage whenever they change.

## Theme system (`t` prop)
Every component receives the active theme object as prop `t`. Key fields:

| Field | Usage |
|-------|-------|
| `t.bg` | Screen background color |
| `t.surface` | Card/panel background |
| `t.card` | Input/inner card background |
| `t.border` / `t.borderLight` | Border colors |
| `t.gold` / `t.goldLight` | Primary accent / highlight |
| `t.text` / `t.textMuted` | Body text / secondary text |
| `t.accent` / `t.accentLight` | Danger/secondary accent |
| `t.navBg` / `t.navActive` / `t.navText` | Bottom nav colors |
| `t.headerBg` | Array of 3 hex strings for LinearGradient |
| `t.btnPrimary` / `t.btnSecondary` | Array of 2 hex strings for LinearGradient |
| `t.shadow` | RN shadow object (spread onto View style) |
| `t.font` | Platform serif font string |

**Adding a new theme:** Add an entry to `src/constants/themes.js` following the exact same shape. Set `locked: true` and `cost: N` to make it purchasable.

## Claude API usage
- Model set in `src/config.js` as `CLAUDE_MODEL`
- `callClaude(messages, systemPrompt, maxTokens)` — standard text completion
- `callClaudeVision(base64Jpeg, prompt)` — vision request with image
- All Claude calls are direct from the client (no backend). For production, route through a proxy.
- Scanner: 300 tokens, expects JSON back `{ name, type, manaCost, found }`
- Battle AI narration: 300 tokens per turn
- Battle tutorial tips: 200 tokens
- Deck auditor: 1500 tokens, expects full JSON response with deck list

## React Native conventions used
- **No HTML elements** — use `View`, `Text`, `TouchableOpacity`, `ScrollView`, `TextInput`
- **No CSS** — use `StyleSheet.create()` or inline RN style objects
- **No `linear-gradient` in style** — use `<LinearGradient colors={t.headerBg}>` from `expo-linear-gradient`
- **No `position: fixed`** — use flex layout + `SafeAreaView` for sticky header/nav
- **No `<select>`** — use `PickerModal` component
- **Shadows** — iOS uses `shadowColor/Offset/Opacity/Radius`; Android uses `elevation`
- **Fonts** — `t.font` resolves to `'Georgia'` on iOS, `'serif'` on Android
- **`gap`** — supported in RN 0.71+ (SDK 51 uses RN 0.74, so gap is fine)

## Card data shape
```js
{
  id: number,
  name: string,
  mc: string,        // mana cost string e.g. '{2}{W}{W}'
  cmc: number,       // converted mana cost
  type: string,      // full type line
  text: string,      // rules text
  color: 'W'|'U'|'B'|'R'|'G'|'C',
  p: number|null,    // power (null for non-creatures)
  t: number|null,    // toughness
  rarity: 'Common'|'Uncommon'|'Rare'|'Mythic'
}
```

## Adding new cards
Edit `src/constants/cards.js` — append to `ALL_CARDS`. The card ID must be unique. Color-coded styles are auto-applied via `COLOR_CARD_STYLES[card.color]`.

## Key dependencies
| Package | Purpose |
|---------|---------|
| `expo ~51.0.28` | Managed workflow |
| `expo-camera ~15.0.16` | Camera scanner (`CameraView`, `useCameraPermissions`) |
| `expo-image-manipulator ~12.0.5` | Resize photo before sending to Vision API |
| `expo-linear-gradient ~13.0.2` | Gradient backgrounds and buttons |
| `@react-native-async-storage/async-storage` | State persistence |
| `react-native-safe-area-context` | Safe area insets for notches/home bars |

## Common tasks

**Add a new module/tab:**
1. Create `src/modules/NewModule.js` — accept `t` prop, return a `ScrollView`
2. Add entry to `TABS` array in `App.js`
3. Add `{tab === 'new' && <NewModule ... t={t} />}` in the content section of `App.js`

**Add a new theme:**
1. Add entry to `THEMES` in `src/constants/themes.js` with all required fields
2. Set `locked: false` (free) or `locked: true, cost: N` (purchasable)
3. `headerBg`, `btnPrimary`, `btnSecondary` must be arrays of hex strings for LinearGradient

**Expand the card database:**
- Add objects to `ALL_CARDS` in `src/constants/cards.js`
- In a future iteration, replace with live Scryfall API calls

**Change the Claude model:**
- Edit `CLAUDE_MODEL` in `src/config.js`
- Current: `claude-sonnet-4-5-20251001`
