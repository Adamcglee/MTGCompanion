import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal, FlatList, StyleSheet, SafeAreaView,
} from 'react-native';

// A cross-platform dropdown replacement using a modal sheet
export default function PickerModal({ value, options, onChange, t, style }) {
  const [visible, setVisible] = useState(false);
  const selected = options.find(o => o.value === value);

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={[styles.trigger, { backgroundColor: t.card, borderColor: t.border }, style]}
        activeOpacity={0.8}
      >
        <Text style={[styles.triggerText, { color: t.text, fontFamily: t.font }]} numberOfLines={1}>
          {selected?.label || 'Select...'}
        </Text>
        <Text style={{ color: t.textMuted, fontSize: 12 }}>▼</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={() => setVisible(false)} />
        <SafeAreaView style={[styles.sheet, { backgroundColor: t.surface, borderColor: t.border }]}>
          <Text style={[styles.sheetTitle, { color: t.gold, fontFamily: t.font, borderBottomColor: t.border }]}>
            Select Option
          </Text>
          <FlatList
            data={options}
            keyExtractor={item => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => { onChange(item.value); setVisible(false); }}
                style={[styles.option, { borderBottomColor: t.borderLight }, item.value === value && { backgroundColor: `${t.gold}20` }]}
                activeOpacity={0.7}
              >
                <Text style={[styles.optionText, { color: item.value === value ? t.gold : t.text, fontFamily: t.font }]}>
                  {item.label}
                </Text>
                {item.value === value && (
                  <Text style={{ color: t.gold, fontSize: 14 }}>✓</Text>
                )}
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 6,
  },
  triggerText: {
    fontSize: 13,
    flex: 1,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    borderTopWidth: 2,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '60%',
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '800',
    padding: 16,
    borderBottomWidth: 1,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
