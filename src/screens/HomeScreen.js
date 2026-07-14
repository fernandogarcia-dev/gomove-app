import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '../api/endpoints';
import { AppScreen } from '../components/AppScreen';
import { BottomNav } from '../components/BottomNav';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Text } from '../components/Text';
import { LoadingState, ErrorState } from '../components/StateViews';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

const WEEK_DAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export function HomeScreen() {
  const { navigate, session, setFlow } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setData(await api.home());
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (!session.accessToken) {
    return (
      <AppScreen scroll={false}>
        <ErrorState message="Faça login para continuar." onRetry={() => navigate('Auth', { next: 'Home' })} />
      </AppScreen>
    );
  }

  if (!data && !error) {
    return (
      <AppScreen scroll={false}>
        <LoadingState />
      </AppScreen>
    );
  }

  if (error) {
    return (
      <AppScreen scroll={false}>
        <ErrorState message={error} onRetry={load} />
      </AppScreen>
    );
  }

  const firstName = data.user?.firstName || data.user?.name?.split?.(' ')?.[0] || session.user?.firstName || 'você';
  const weekProgress = data.weekProgress || data.progress?.week || [];
  const hasActivePlan = Boolean(data.activePlanId || data.hasActivePlan || data.plan);

  return (
    <AppScreen bottomNav={<BottomNav active="home" />}>
      <View style={styles.topRow}>
        <View style={styles.topCopy}>
          <Text variant="small" color={colors.primary}>Olá, {firstName}</Text>
          <Text variant="title">Seu movimento de hoje</Text>
          <Text variant="small">Continue no plano ou explore novos exercícios.</Text>
        </View>
        {data.user?.avatarInitials || firstName ? (
          <View style={styles.avatar}>
            <Text color={colors.white}>
              {(data.user?.avatarInitials || firstName.slice(0, 1)).toUpperCase()}
            </Text>
          </View>
        ) : null}
      </View>

      <Card>
        <Text variant="label">PROGRESSO DA SEMANA</Text>
        <View style={styles.weekStrip}>
          {WEEK_DAYS.map((label, index) => {
            const done = Boolean(weekProgress[index]?.completed || weekProgress[index] === true);
            return (
              <View key={`${label}-${index}`} style={styles.dayCol}>
                <View style={[styles.dayDot, done && styles.dayDotDone]} />
                <Text variant="tiny" center color={done ? colors.primary : colors.muted2}>{label}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      {hasActivePlan ? (
        <Button
          title="Continuar plano"
          onPress={() => {
            if (data.activePlanId) setFlow({ planId: data.activePlanId });
            navigate('Plan');
          }}
        />
      ) : (
        <Button
          title="Criar meu plano"
          onPress={() => navigate('Questionnaire')}
        />
      )}

      <Button title="Ver exercícios" variant="outline" onPress={() => navigate('Exercises')} />

      {data.tip ? (
        <Card accent>
          <Text variant="h2">Dica do dia</Text>
          <Text variant="small" style={styles.tip}>{data.tip}</Text>
        </Card>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  topCopy: { flex: 1, paddingRight: 12 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  weekStrip: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  dayCol: { alignItems: 'center', flex: 1 },
  dayDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.bg2,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 6
  },
  dayDotDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark
  },
  tip: { marginTop: 8 }
});
