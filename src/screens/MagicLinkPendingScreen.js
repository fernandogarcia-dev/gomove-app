import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export function MagicLinkPendingScreen({ params }) {
  const { replace } = useApp();

  return (
    <AppScreen>
      <Header title="Link enviado" />
      <View style={styles.icon}>
        <Text variant="title">✉</Text>
      </View>
      <Text variant="title" center>Aguardando sua confirmação</Text>
      <Text variant="small" center style={styles.sub}>
        Enviamos um link mágico para {params?.email || 'seu e-mail'}. Abra o e-mail neste dispositivo e toque no link para entrar no GoMove.
      </Text>
      <Card accent>
        <Text variant="h2">O que acontece agora?</Text>
        <Text variant="small" style={styles.item}>1. Você abre o e-mail recebido.</Text>
        <Text variant="small" style={styles.item}>2. Toca no link seguro.</Text>
        <Text variant="small" style={styles.item}>3. O app valida o token e libera sua sessão.</Text>
      </Card>
      <Card>
        <Text variant="small" color={colors.primary}>Sem senha</Text>
        <Text variant="tiny">Link único · Expira automaticamente</Text>
      </Card>
      <Button
        title="Voltar e trocar e-mail"
        variant="muted"
        onPress={() => replace('Auth', { next: params?.next || 'Home' })}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 78,
    height: 78,
    borderRadius: 26,
    backgroundColor: colors.cardSoft,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border
  },
  sub: { marginTop: 12 },
  item: { marginTop: 8 }
});
