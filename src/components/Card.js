import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

function CardChevron({ accent }) {
  return (
    <Text
      style={[styles.chevron, { color: accent ? colors.primary : colors.muted }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      ›
    </Text>
  );
}

function CardContent({ children, onPress, accent, showChevron }) {
  if (!onPress || showChevron === false) {
    return children;
  }

  return (
    <View style={styles.clickableRow}>
      <View style={styles.clickableContent}>{children}</View>
      <CardChevron accent={accent} />
    </View>
  );
}

export function Card({ children, style, onPress, accent, showChevron }) {
  const baseStyle = [styles.card, accent && styles.accent, style];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [baseStyle, pressed && styles.pressed]}
      >
        <CardContent onPress={onPress} accent={accent} showChevron={showChevron}>
          {children}
        </CardContent>
      </Pressable>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 12
  },
  accent: { backgroundColor: colors.cardSoft, borderColor: colors.primary },
  pressed: { opacity: 0.86, transform: [{ scale: 0.995 }] },
  clickableRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  clickableContent: {
    flex: 1,
    minWidth: 0
  },
  chevron: {
    fontSize: 32,
    lineHeight: 34,
    fontWeight: '500',
    marginLeft: 12,
    marginTop: -1
  }
});
