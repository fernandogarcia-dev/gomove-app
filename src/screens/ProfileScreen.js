import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '../api/endpoints';
import { AppScreen } from '../components/AppScreen';
import { BottomNav } from '../components/BottomNav';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { LoadingState } from '../components/StateViews';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export function ProfileScreen() {
  const { logout, session, navigate } = useApp();
  const [data, setData] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    api.profile()
      .then(setData)
      .catch(() => {
        setData({
          name: session.user?.name || '',
          email: session.user?.email || '',
          isPro: Boolean(session.user?.isPro)
        });
      });
  }, []);

  if (!data) {
    return (
      <AppScreen scroll={false} bottomNav={<BottomNav active="profile" />}>
        <LoadingState />
      </AppScreen>
    );
  }

  const isPro = Boolean(data.isPro || data.subscription?.status === 'active' || session.user?.isPro);
  const name = data.name || session.user?.name || 'Usuário GoMove';
  const email = data.email || session.user?.email || '';

  return (
    <AppScreen bottomNav={<BottomNav active="profile" />}>
      <Header title="Perfil" back={false} />

      <Card>
        <View style={styles.row}>
          <View style={styles.avatar}>
            <Text color={colors.white}>{(name || 'G').slice(0, 1).toUpperCase()}</Text>
          </View>
          <View style={styles.copy}>
            <Text variant="h2">{name}</Text>
            <Text variant="small">{email}</Text>
          </View>
          {isPro ? (
            <View style={styles.badge}>
              <Text variant="tiny" color={colors.white}>PRO</Text>
            </View>
          ) : null}
        </View>
      </Card>

      {!isPro ? (
        <Card accent onPress={() => navigate('Pro')}>
          <Text variant="h2">GoMove PRO</Text>
          <Text variant="small" style={styles.meta}>
            Vídeos, planos avançados e acompanhamento completo.
          </Text>
        </Card>
      ) : (
        <Card accent>
          <Text variant="h2">Assinatura ativa</Text>
          <Text variant="small" style={styles.meta}>Você tem acesso aos recursos PRO.</Text>
        </Card>
      )}

      <Button
        title="Sair da conta"
        variant="danger"
        loading={loggingOut}
        onPress={async () => {
          setLoggingOut(true);
          try {
            await logout();
          } finally {
            setLoggingOut(false);
          }
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  copy: { flex: 1, marginLeft: 12 },
  badge: {
    backgroundColor: colors.primaryDark,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  meta: { marginTop: 8 }
});
