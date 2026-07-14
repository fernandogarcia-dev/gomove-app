import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { Button } from './Button';
import { Text } from './Text';

export function LoadingState({ text = 'Carregando...' }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text variant="small" center style={styles.msg}>{text}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <Text variant="h2" center>Algo não saiu como esperado</Text>
      <Text variant="small" center style={styles.msg}>{message}</Text>
      {onRetry ? <Button title="Tentar novamente" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 20,
    paddingTop: 40
  },
  msg: { marginTop: 12 }
});
