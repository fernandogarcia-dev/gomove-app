import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { Text } from './Text';

export function BackButton({ onPress, style }) {
  const { goBack, canGoBack } = useApp();
  const handlePress = onPress || (() => {
    if (canGoBack) goBack();
  });

  if (!onPress && !canGoBack) {
    return <View style={styles.backGhost} />;
  }

  return (
    <Pressable onPress={handlePress} style={[styles.back, style]}>
      <Text center>‹</Text>
    </Pressable>
  );
}

export function Header({ title, subtitle, back = true, onBack, right, style }) {
  const { goBack, canGoBack } = useApp();
  const handleBack = onBack || goBack;
  const showBack = back && (onBack ? true : canGoBack);

  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.row}>
        {showBack ? <BackButton onPress={handleBack} /> : <View style={styles.backGhost} />}
        <Text variant="h2" center style={styles.title}>{title}</Text>
        <View style={styles.right}>{right}</View>
      </View>
      {subtitle ? <Text variant="small" center style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center' },
  back: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  backGhost: { width: 34 },
  title: { flex: 1 },
  right: { width: 44, alignItems: 'flex-end' },
  subtitle: { marginTop: 4 }
});
