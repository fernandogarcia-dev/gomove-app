import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { api } from '../api/endpoints';
import { AppScreen } from '../components/AppScreen';
import { BottomNav } from '../components/BottomNav';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { LoadingState, ErrorState } from '../components/StateViews';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

const REGIONS = [
  { id: 'all', label: 'Todos' },
  { id: 'neck', label: 'Pescoço' },
  { id: 'shoulders', label: 'Ombros' },
  { id: 'back', label: 'Costas' },
  { id: 'hips', label: 'Quadril' },
  { id: 'knees', label: 'Joelhos' }
];

export function ExercisesScreen() {
  const { navigate } = useApp();
  const [items, setItems] = useState([]);
  const [region, setRegion] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load(nextRegion = region) {
    setLoading(true);
    setError('');
    try {
      const query = nextRegion && nextRegion !== 'all' ? { region: nextRegion } : undefined;
      const data = await api.exercises(query);
      setItems(Array.isArray(data) ? data : data.exercises || data.items || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load('all');
  }, []);

  const filtered = useMemo(() => {
    if (region === 'all') return items;
    return items.filter((item) => {
      const value = String(item.region || item.bodyRegion || '').toLowerCase();
      return value === region || value.includes(region);
    });
  }, [items, region]);

  if (loading && !items.length) {
    return (
      <AppScreen scroll={false} bottomNav={<BottomNav active="exercises" />}>
        <LoadingState text="Carregando exercícios..." />
      </AppScreen>
    );
  }

  if (error && !items.length) {
    return (
      <AppScreen scroll={false} bottomNav={<BottomNav active="exercises" />}>
        <ErrorState message={error} onRetry={() => load(region)} />
      </AppScreen>
    );
  }

  return (
    <AppScreen bottomNav={<BottomNav active="exercises" />}>
      <Header title="Exercícios" back={false} />
      <Text variant="small" style={styles.sub}>Filtre por região e abra o detalhe.</Text>

      <View style={styles.chips}>
        {REGIONS.map((item) => {
          const selected = item.id === region;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                setRegion(item.id);
                load(item.id);
              }}
              style={[styles.chip, selected && styles.chipActive]}
            >
              <Text variant="tiny" color={selected ? colors.white : colors.muted}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filtered.length ? filtered.map((exercise) => (
        <Card
          key={exercise.id}
          onPress={() => navigate('ExerciseDetail', { exerciseId: exercise.id })}
        >
          <Text variant="h2">{exercise.title || exercise.name}</Text>
          <Text variant="small" style={styles.meta}>
            {(exercise.region || exercise.bodyRegion || 'Geral')} · {exercise.difficulty || 'Iniciante'}
          </Text>
        </Card>
      )) : (
        <Card>
          <Text variant="small">Nenhum exercício encontrado para este filtro.</Text>
        </Card>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  sub: { marginBottom: 8 },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.bg2,
    borderWidth: 1,
    borderColor: colors.border
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark
  },
  meta: { marginTop: 6 }
});
