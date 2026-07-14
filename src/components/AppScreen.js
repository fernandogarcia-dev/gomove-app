import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

const HORIZONTAL_PADDING = 20;
const CONTENT_PADDING_BOTTOM = 28;

export function AppScreen({ children, scroll = true, bottomNav, style, contentStyle }) {
  const insets = useSafeAreaInsets();
  const resolvedContentStyle = [
    styles.content,
    {
      paddingTop: HORIZONTAL_PADDING + insets.top,
      paddingBottom: CONTENT_PADDING_BOTTOM + (bottomNav ? 0 : insets.bottom),
      paddingHorizontal: HORIZONTAL_PADDING
    },
    contentStyle
  ];

  const body = scroll ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={resolvedContentStyle}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, styles.flex, resolvedContentStyle]}>{children}</View>
  );

  return (
    <View style={[styles.root, style]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        {body}
        {bottomNav}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  scroll: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'flex-start' }
});
