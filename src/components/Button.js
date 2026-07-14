import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { Text } from './Text';

export function Button({ title, children, onPress, variant = 'primary', disabled, loading, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        (disabled || loading) && styles.disabled,
        pressed && !disabled && styles.pressed,
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.primary : colors.white} />
      ) : (
        children || (
          <Text
            variant="button"
            center
            color={variant === 'outline' ? colors.primary : colors.white}
          >
            {title}
          </Text>
        )
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginTop: 12
  },
  primary: { backgroundColor: colors.primary },
  accent: { backgroundColor: colors.accent },
  danger: { backgroundColor: colors.danger },
  outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
  muted: { backgroundColor: colors.bg2 },
  disabled: { opacity: 0.55 },
  pressed: { transform: [{ scale: 0.99 }], opacity: 0.9 }
});
