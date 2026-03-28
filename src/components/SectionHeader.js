import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SectionHeader({ icon, title, subtitle, t }) {
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: t.gold, fontFamily: t.font }]}>
        {icon}  {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: t.textMuted, fontFamily: t.font }]}>{subtitle}</Text>
      ) : null}
      <View style={[styles.divider, { backgroundColor: t.gold }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
  },
  divider: {
    height: 2,
    width: '60%',
    borderRadius: 2,
    marginTop: 8,
    opacity: 0.8,
  },
});
