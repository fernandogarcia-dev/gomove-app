import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Button';
import { Text } from '../components/Text';
import { BrandLogo } from '../components/BrandLogo';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export function OnboardingScreen() {
  const { replace } = useApp();

  return (
    <AppScreen scroll={false} contentStyle={styles.content}>
      <BrandLogo width={260} style={styles.logo} />
      <Text variant="hero" center style={styles.title}>Movimento que alivia</Text>
      <Text variant="body" center color={colors.muted} style={styles.subtitle}>
        Planos personalizados de exercícios em casa para aliviar dores e se mover melhor todos os dias.
      </Text>
      <View style={styles.spacer} />
      <Button title="Entrar" style={styles.button} onPress={() => replace('Auth', { next: 'Home' })} />
      <Button
        title="Começar"
        variant="outline"
        style={styles.button}
        onPress={() => replace('Auth', { next: 'Questionnaire' })}
      />
      <Text variant="tiny" center style={styles.footer}>Sem senha · Link mágico por e-mail</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center' },
  logo: { marginBottom: 28 },
  title: { marginTop: 16 },
  subtitle: { marginTop: 16, maxWidth: 300 },
  spacer: { flex: 1, minHeight: 160 },
  button: { width: '92%', alignSelf: 'center' },
  footer: { marginTop: 12 }
});
