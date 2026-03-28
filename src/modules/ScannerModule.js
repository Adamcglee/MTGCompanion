import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, FlatList,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import SectionHeader from '../components/SectionHeader';
import CardChip from '../components/CardChip';
import Btn from '../components/Btn';
import { callClaudeVision } from '../utils/api';
import { ALL_CARDS, RARITY_COLOR } from '../constants/cards';

export default function ScannerModule({ collection, setCollection, t }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [manualSearch, setManualSearch] = useState('');
  const [manualResults, setManualResults] = useState([]);
  const [addedMsg, setAddedMsg] = useState('');
  const cameraRef = useRef(null);

  const startCamera = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) return;
    }
    setScanning(true);
    setResult(null);
  };

  const captureAndAnalyze = async () => {
    if (!cameraRef.current) return;
    setAnalyzing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ base64: false, quality: 0.8 });
      // Resize for faster upload
      const resized = await manipulateAsync(
        photo.uri,
        [{ resize: { width: 640 } }],
        { compress: 0.8, format: SaveFormat.JPEG, base64: true }
      );

      const text = await callClaudeVision(
        resized.base64,
        'This is a Magic: The Gathering card. Return ONLY a JSON object: {"name":"exact card name","type":"card type line","manaCost":"mana cost","found":true}. If you cannot identify it as an MTG card, return {"found":false}.'
      );

      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      if (parsed.found) {
        const match = ALL_CARDS.find(c => c.name.toLowerCase() === parsed.name?.toLowerCase());
        setResult({ identified: parsed, matched: match || null });
      } else {
        setResult({ identified: null, matched: null, notFound: true });
      }
    } catch (err) {
      setResult({ identified: null, matched: null, notFound: true, error: err.message });
    }
    setAnalyzing(false);
  };

  const addScannedCard = (card) => {
    setCollection(prev => ({ ...prev, [card.id]: (prev[card.id] || 0) + 1 }));
    setAddedMsg(`✓ Added ${card.name} to collection!`);
    setResult(null);
    setScanning(false);
    setTimeout(() => setAddedMsg(''), 2500);
  };

  const handleManualSearch = (q) => {
    setManualSearch(q);
    if (q.length < 2) { setManualResults([]); return; }
    setManualResults(ALL_CARDS.filter(c => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8));
  };

  const addManual = (card) => {
    setCollection(prev => ({ ...prev, [card.id]: (prev[card.id] || 0) + 1 }));
    setAddedMsg(`✓ Added ${card.name}!`);
    setManualSearch('');
    setManualResults([]);
    setTimeout(() => setAddedMsg(''), 2500);
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
      <SectionHeader icon="📷" title="Card Scanner" subtitle="Scan or search to add cards to your collection" t={t} />

      {/* Camera Area */}
      <View style={[styles.panel, { backgroundColor: t.surface, borderColor: t.border }]}>
        {scanning ? (
          <View>
            <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing="back"
            >
              {/* Targeting overlay */}
              <View style={[styles.cameraOverlay, { borderColor: t.gold }]}>
                <View style={[styles.targetBox, { borderColor: t.gold }]} />
              </View>
            </CameraView>
            <View style={styles.cameraButtons}>
              <Btn
                onPress={captureAndAnalyze}
                disabled={analyzing}
                style={{ flex: 1 }}
                t={t}
              >
                {analyzing ? '🔍 Analyzing...' : '📸 Capture & Identify'}
              </Btn>
              <View style={{ width: 10 }} />
              <Btn onPress={() => { setScanning(false); setResult(null); }} variant="secondary" style={{ flex: 1 }} t={t}>
                ✕ Stop
              </Btn>
            </View>
            {analyzing && (
              <View style={styles.analyzingRow}>
                <ActivityIndicator color={t.gold} size="small" />
                <Text style={[styles.analyzingText, { color: t.textMuted, fontFamily: t.font }]}>
                  Claude Vision is identifying the card...
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.cameraIcon}>📷</Text>
            <Text style={[styles.placeholderText, { color: t.textMuted, fontFamily: t.font }]}>
              Point your camera at a Magic card to identify and add it to your collection
            </Text>
            <Btn onPress={startCamera} t={t} style={{ marginTop: 4 }}>
              🎥 Start Camera Scanner
            </Btn>
          </View>
        )}
      </View>

      {/* Scan Result */}
      {result && (
        <View style={[styles.panel, { backgroundColor: t.surface, borderColor: result.matched ? t.gold : t.accent, borderWidth: 2 }]}>
          {result.matched ? (
            <>
              <Text style={[styles.identifiedLabel, { color: t.gold, fontFamily: t.font }]}>✨ Card Identified!</Text>
              <CardChip card={result.matched} t={t} />
              <Btn onPress={() => addScannedCard(result.matched)} style={{ marginTop: 10 }} t={t}>
                + Add to Collection
              </Btn>
            </>
          ) : (
            <Text style={[styles.notFoundText, { color: t.accent, fontFamily: t.font }]}>
              ❌ Could not identify this card. Try manual search below.
              {result.error ? `\n(${result.error})` : ''}
            </Text>
          )}
        </View>
      )}

      {/* Added confirmation */}
      {!!addedMsg && (
        <View style={[styles.addedBanner, { backgroundColor: `${t.gold}22`, borderColor: t.gold }]}>
          <Text style={[styles.addedText, { color: t.gold, fontFamily: t.font }]}>{addedMsg}</Text>
        </View>
      )}

      {/* Manual Search */}
      <View style={[styles.panel, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Text style={[styles.sectionLabel, { color: t.text, fontFamily: t.font }]}>🔍 Manual Card Search</Text>
        <TextInput
          value={manualSearch}
          onChangeText={handleManualSearch}
          placeholder="Type card name to search..."
          placeholderTextColor={t.textMuted}
          style={[styles.searchInput, { backgroundColor: t.card, borderColor: t.border, color: t.text, fontFamily: t.font }]}
        />
        {manualResults.length > 0 && (
          <View style={[styles.searchResults, { backgroundColor: t.card, borderColor: t.border }]}>
            {manualResults.map(c => (
              <TouchableOpacity
                key={c.id}
                onPress={() => addManual(c)}
                style={[styles.searchResultItem, { borderBottomColor: t.borderLight }]}
                activeOpacity={0.7}
              >
                <Text style={[styles.resultName, { color: t.text, fontFamily: t.font }]} numberOfLines={1}>{c.name}</Text>
                <Text style={[styles.resultType, { color: t.textMuted, fontFamily: t.font }]} numberOfLines={1}>{c.type}</Text>
                <Text style={[styles.resultRarity, { color: RARITY_COLOR[c.rarity] }]}>{c.rarity}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <Text style={[styles.dbNote, { color: t.textMuted, fontFamily: t.font }]}>
          {ALL_CARDS.length} cards in database
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  camera: {
    width: '100%',
    height: 260,
    borderRadius: 10,
    overflow: 'hidden',
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 3,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetBox: {
    width: 200,
    height: 140,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  cameraButtons: {
    flexDirection: 'row',
    marginTop: 10,
  },
  analyzingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  analyzingText: {
    fontSize: 12,
    flex: 1,
  },
  cameraPlaceholder: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  cameraIcon: {
    fontSize: 56,
    marginBottom: 12,
  },
  placeholderText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  identifiedLabel: {
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 10,
  },
  notFoundText: {
    fontSize: 14,
    lineHeight: 20,
  },
  addedBanner: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
  },
  addedText: {
    fontWeight: '700',
  },
  sectionLabel: {
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 10,
  },
  searchInput: {
    borderWidth: 2,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  searchResults: {
    borderWidth: 2,
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 280,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  resultName: {
    fontWeight: '700',
    fontSize: 13,
    flex: 1,
  },
  resultType: {
    fontSize: 11,
    flex: 1,
  },
  resultRarity: {
    fontSize: 10,
    fontWeight: '700',
    flexShrink: 0,
  },
  dbNote: {
    fontSize: 12,
    marginTop: 8,
  },
});
