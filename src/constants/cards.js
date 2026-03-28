export const MANA_COLORS = { W: '☀️', U: '💧', B: '💀', R: '🔥', G: '🌿', C: '⚙️' };
export const COLOR_NAMES = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green', C: 'Colorless' };

export const COLOR_CARD_STYLES = {
  W: { bg: '#fffdf0', border: '#d4a843', text: '#5c4010', badge: '#c9a84c' },
  U: { bg: '#f0f5ff', border: '#4a7ac9', text: '#1a3570', badge: '#3498db' },
  B: { bg: '#1e1525', border: '#6b4a90', text: '#c8b0e0', badge: '#7d3c98' },
  R: { bg: '#fff0ed', border: '#c0392b', text: '#7a1e15', badge: '#e74c3c' },
  G: { bg: '#f0faf0', border: '#27ae60', text: '#155724', badge: '#27ae60' },
  C: { bg: '#f4f4f0', border: '#8a8070', text: '#4a4035', badge: '#7f8c8d' },
};

export const RARITY_COLOR = {
  Common: '#888',
  Uncommon: '#4a90d9',
  Rare: '#c9a84c',
  Mythic: '#e67e22',
};

export const ALL_CARDS = [
  // White
  { id: 1,  name: 'Serra Angel',          mc: '{3}{W}{W}', cmc: 5, type: 'Creature — Angel',             text: 'Flying, vigilance.',                                                                                   color: 'W', p: 4,    t: 4,    rarity: 'Uncommon' },
  { id: 2,  name: 'White Knight',          mc: '{W}{W}',    cmc: 2, type: 'Creature — Human Knight',       text: 'First strike, protection from black.',                                                                 color: 'W', p: 2,    t: 2,    rarity: 'Uncommon' },
  { id: 3,  name: 'Savannah Lions',        mc: '{W}',       cmc: 1, type: 'Creature — Cat',                text: '',                                                                                                     color: 'W', p: 2,    t: 1,    rarity: 'Rare' },
  { id: 4,  name: 'Wrath of God',          mc: '{2}{W}{W}', cmc: 4, type: 'Sorcery',                       text: 'Destroy all creatures. They can\'t be regenerated.',                                                   color: 'W', p: null, t: null, rarity: 'Rare' },
  { id: 5,  name: 'Swords to Plowshares', mc: '{W}',       cmc: 1, type: 'Instant',                       text: 'Exile target creature. Its controller gains life equal to its power.',                                  color: 'W', p: null, t: null, rarity: 'Uncommon' },
  { id: 6,  name: 'Plains',               mc: '',          cmc: 0, type: 'Basic Land — Plains',           text: '{T}: Add {W}.',                                                                                        color: 'W', p: null, t: null, rarity: 'Common' },
  { id: 7,  name: 'Disenchant',            mc: '{1}{W}',    cmc: 2, type: 'Instant',                       text: 'Destroy target artifact or enchantment.',                                                              color: 'W', p: null, t: null, rarity: 'Common' },
  // Blue
  { id: 8,  name: 'Counterspell',          mc: '{U}{U}',    cmc: 2, type: 'Instant',                       text: 'Counter target spell.',                                                                                color: 'U', p: null, t: null, rarity: 'Common' },
  { id: 9,  name: 'Merfolk Looter',        mc: '{1}{U}',    cmc: 2, type: 'Creature — Merfolk Rogue',      text: '{T}: Draw a card, then discard a card.',                                                               color: 'U', p: 1,    t: 1,    rarity: 'Common' },
  { id: 10, name: 'Prodigal Sorcerer',     mc: '{2}{U}',    cmc: 3, type: 'Creature — Human Wizard',       text: '{T}: Deals 1 damage to any target.',                                                                   color: 'U', p: 1,    t: 1,    rarity: 'Common' },
  { id: 11, name: 'Brainstorm',            mc: '{U}',       cmc: 1, type: 'Instant',                       text: 'Draw three cards, then put two cards from your hand on top of your library in any order.',             color: 'U', p: null, t: null, rarity: 'Common' },
  { id: 12, name: 'Force of Will',         mc: '{3}{U}{U}', cmc: 5, type: 'Instant',                       text: 'You may pay 1 life and exile a blue card from your hand rather than pay this spell\'s mana cost. Counter target spell.', color: 'U', p: null, t: null, rarity: 'Uncommon' },
  { id: 13, name: 'Island',               mc: '',          cmc: 0, type: 'Basic Land — Island',           text: '{T}: Add {U}.',                                                                                        color: 'U', p: null, t: null, rarity: 'Common' },
  { id: 14, name: 'Mana Leak',            mc: '{1}{U}',    cmc: 2, type: 'Instant',                       text: 'Counter target spell unless its controller pays {3}.',                                                  color: 'U', p: null, t: null, rarity: 'Common' },
  // Black
  { id: 15, name: 'Dark Ritual',          mc: '{B}',       cmc: 1, type: 'Instant',                       text: 'Add {B}{B}{B}.',                                                                                       color: 'B', p: null, t: null, rarity: 'Common' },
  { id: 16, name: 'Hypnotic Specter',     mc: '{1}{B}{B}', cmc: 3, type: 'Creature — Specter',            text: 'Flying. Whenever deals combat damage to a player, that player discards a card at random.',              color: 'B', p: 2,    t: 2,    rarity: 'Uncommon' },
  { id: 17, name: 'Terror',               mc: '{1}{B}',    cmc: 2, type: 'Instant',                       text: 'Destroy target nonartifact, nonblack creature.',                                                       color: 'B', p: null, t: null, rarity: 'Common' },
  { id: 18, name: 'Demonic Tutor',        mc: '{1}{B}',    cmc: 2, type: 'Sorcery',                       text: 'Search your library for a card and put that card into your hand.',                                     color: 'B', p: null, t: null, rarity: 'Uncommon' },
  { id: 19, name: 'Swamp',               mc: '',          cmc: 0, type: 'Basic Land — Swamp',            text: '{T}: Add {B}.',                                                                                        color: 'B', p: null, t: null, rarity: 'Common' },
  { id: 20, name: 'Necropotence',         mc: '{B}{B}{B}', cmc: 3, type: 'Enchantment',                   text: 'Skip your draw step. Whenever you discard a card, exile it. Pay 1 life: Exile the top card of your library face down.', color: 'B', p: null, t: null, rarity: 'Rare' },
  // Red
  { id: 21, name: 'Lightning Bolt',       mc: '{R}',       cmc: 1, type: 'Instant',                       text: 'Lightning Bolt deals 3 damage to any target.',                                                         color: 'R', p: null, t: null, rarity: 'Common' },
  { id: 22, name: 'Shivan Dragon',        mc: '{4}{R}{R}', cmc: 6, type: 'Creature — Dragon',             text: 'Flying. {R}: +1/+0 until end of turn.',                                                                color: 'R', p: 5,    t: 5,    rarity: 'Rare' },
  { id: 23, name: 'Goblin Guide',         mc: '{R}',       cmc: 1, type: 'Creature — Goblin Scout',       text: 'Haste. Whenever attacks, defending player reveals the top card of their library.',                     color: 'R', p: 2,    t: 2,    rarity: 'Rare' },
  { id: 24, name: 'Chain Lightning',      mc: '{R}',       cmc: 1, type: 'Sorcery',                       text: 'Chain Lightning deals 3 damage to any target.',                                                        color: 'R', p: null, t: null, rarity: 'Common' },
  { id: 25, name: 'Fireball',             mc: '{X}{R}',    cmc: 1, type: 'Sorcery',                       text: 'Deals X damage divided among any number of targets.',                                                  color: 'R', p: null, t: null, rarity: 'Common' },
  { id: 26, name: 'Mountain',             mc: '',          cmc: 0, type: 'Basic Land — Mountain',         text: '{T}: Add {R}.',                                                                                        color: 'R', p: null, t: null, rarity: 'Common' },
  { id: 27, name: 'Eidolon of the Great Revel', mc: '{R}{R}', cmc: 2, type: 'Enchantment Creature',       text: 'Whenever a player casts a spell with CMC 3 or less, that player takes 2 damage.',                     color: 'R', p: 2,    t: 2,    rarity: 'Rare' },
  // Green
  { id: 28, name: 'Llanowar Elves',       mc: '{G}',       cmc: 1, type: 'Creature — Elf Druid',          text: '{T}: Add {G}.',                                                                                        color: 'G', p: 1,    t: 1,    rarity: 'Common' },
  { id: 29, name: 'Birds of Paradise',    mc: '{G}',       cmc: 1, type: 'Creature — Bird',               text: 'Flying. {T}: Add one mana of any color.',                                                              color: 'G', p: 0,    t: 1,    rarity: 'Rare' },
  { id: 30, name: 'Giant Growth',         mc: '{G}',       cmc: 1, type: 'Instant',                       text: 'Target creature gets +3/+3 until end of turn.',                                                        color: 'G', p: null, t: null, rarity: 'Common' },
  { id: 31, name: 'Tarmogoyf',            mc: '{1}{G}',    cmc: 2, type: 'Creature — Lhurgoyf',           text: 'Power = number of card types in graveyards. Toughness = that number plus 1.',                         color: 'G', p: null, t: null, rarity: 'Mythic' },
  { id: 32, name: 'Rampant Growth',       mc: '{1}{G}',    cmc: 2, type: 'Sorcery',                       text: 'Search your library for a basic land card and put it onto the battlefield tapped.',                   color: 'G', p: null, t: null, rarity: 'Common' },
  { id: 33, name: 'Forest',              mc: '',          cmc: 0, type: 'Basic Land — Forest',            text: '{T}: Add {G}.',                                                                                        color: 'G', p: null, t: null, rarity: 'Common' },
  { id: 34, name: 'Elvish Mystic',        mc: '{G}',       cmc: 1, type: 'Creature — Elf Druid',          text: '{T}: Add {G}.',                                                                                        color: 'G', p: 1,    t: 1,    rarity: 'Common' },
  // Colorless / Artifacts
  { id: 35, name: 'Black Lotus',          mc: '{0}',       cmc: 0, type: 'Artifact',                      text: '{T}, Sacrifice: Add three mana of any one color.',                                                     color: 'C', p: null, t: null, rarity: 'Mythic' },
  { id: 36, name: 'Sol Ring',             mc: '{1}',       cmc: 1, type: 'Artifact',                      text: '{T}: Add {C}{C}.',                                                                                     color: 'C', p: null, t: null, rarity: 'Uncommon' },
  { id: 37, name: 'Mox Ruby',             mc: '{0}',       cmc: 0, type: 'Artifact',                      text: '{T}: Add {R}.',                                                                                        color: 'C', p: null, t: null, rarity: 'Mythic' },
  { id: 38, name: 'Chaos Orb',            mc: '{2}',       cmc: 2, type: 'Artifact',                      text: 'Flip onto battlefield. Destroy all permanents it touches.',                                            color: 'C', p: null, t: null, rarity: 'Rare' },
];
