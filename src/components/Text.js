import React from 'react';
import { Text as RNText, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export function Text({ children, variant = 'body', color, center, style, ...props }) {
  return (
    <RNText
      {...props}
      style={[styles.base, styles[variant], center && styles.center, color && { color }, style]}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: { color: colors.text, fontWeight: '500' },
  hero: { fontSize: 32, lineHeight: 38, fontWeight: '900', letterSpacing: -0.8 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '900', letterSpacing: -0.4 },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  small: { fontSize: 12, lineHeight: 17, color: colors.muted },
  tiny: { fontSize: 10, lineHeight: 14, color: colors.muted2, letterSpacing: 0.8 },
  label: { fontSize: 12, lineHeight: 16, color: colors.primary, fontWeight: '900', letterSpacing: 1.2 },
  button: { fontSize: 15, fontWeight: '900' },
  center: { textAlign: 'center' }
});
