import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function Btn({ children, onPress, style, variant = 'primary', disabled = false, t }) {
  const isGhost = variant === 'ghost';

  if (isGhost) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.75}
        style={[styles.base, { borderColor: t.gold, borderWidth: 1, backgroundColor: 'transparent', opacity: disabled ? 0.5 : 1 }, style]}
      >
        <Text style={[styles.text, { color: t.gold, fontFamily: t.font }]}>{children}</Text>
      </TouchableOpacity>
    );
  }

  const colors = disabled
    ? ['#555', '#444']
    : variant === 'primary'
    ? t.btnPrimary
    : t.btnSecondary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[styles.outerWrap, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.gradient}>
        <Text style={[styles.text, { fontFamily: t.font }]}>{children}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  base: {
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});
