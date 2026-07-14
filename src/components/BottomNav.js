import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { Text } from './Text';

export function BottomNav({ active }) {
  const { resetTo } = useApp();
  const insets = useSafeAreaInsets();
  const items = [
    { id: 'home', label: 'Início', icon: '⌂', screen: 'Home' },
    { id: 'exercises', label: 'Exercícios', icon: '✦', screen: 'Exercises' },
    { id: 'plan', label: 'Plano', icon: '◷', screen: 'Plan' },
    { id: 'profile', label: 'Perfil', icon: '♙', screen: 'Profile' }
  ];

  return (
    <View style={[styles.nav, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {items.map((item) => {
        const selected = item.id === active;
        return (
          <Pressable key={item.id} onPress={() => resetTo(item.screen)} style={styles.item}>
            <Text center color={selected ? colors.primary : colors.muted2}>{item.icon}</Text>
            <Text variant="tiny" center color={selected ? colors.primary : colors.muted2}>
              {item.label}
            </Text>
            {selected ? <View style={styles.dot} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    minHeight: 64,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 10
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginTop: 4
  }
});
