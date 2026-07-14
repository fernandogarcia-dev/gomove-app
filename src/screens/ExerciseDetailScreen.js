import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { api } from '../api/endpoints';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { LoadingState, ErrorState } from '../components/StateViews';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export function ExerciseDetailScreen({ params }) {
  const { navigate, session } = useApp();
  const exerciseId = params?.exerciseId;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setData(await api.exerciseById(exerciseId));
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    if (exerciseId) load();
  }, [exerciseId]);

  if (!exerciseId) {
    return (
      <AppScreen>
        <Header title="Exercício" />
        <ErrorState message="Exercício não encontrado." onRetry={() => navigate('Exercises')} />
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
      <AppScreen>
        <Header title="Exercício" />
        <ErrorState message={error} onRetry={load} />
      </AppScreen>
    );
  }

  const exercise = data.exercise || data;
  const isPro = Boolean(session.user?.isPro || data.isPro || exercise.isProUnlocked);
  const instructions = exercise.instructions || exercise.steps || [];
  const sets = exercise.sets || exercise.prescription?.sets;
  const reps = exercise.reps || exercise.prescription?.reps;

  return (
    <AppScreen>
      <Header title={exercise.title || exercise.name || 'Exercício'} />
      <Text variant="small" color={colors.muted}>
        {(exercise.region || exercise.bodyRegion || 'Geral')} · {exercise.difficulty || 'Iniciante'}
      </Text>

      <Card>
        <Text variant="label">SÉRIES</Text>
        <Text variant="h2" style={styles.sets}>
          {sets ? `${sets} séries` : 'Conforme plano'}{reps ? ` · ${reps} reps` : ''}
        </Text>
      </Card>

      <Card>
        <Text variant="h2">Como fazer</Text>
        {Array.isArray(instructions) && instructions.length ? (
          instructions.map((step, index) => (
            <Text key={`${index}-${step}`} variant="small" style={styles.step}>
              {index + 1}. {typeof step === 'string' ? step : step.text || step.title}
            </Text>
          ))
        ) : (
          <Text variant="small" style={styles.step}>
            {exercise.description || 'Siga o movimento com controle e respire profundamente.'}
          </Text>
        )}
      </Card>

      <Card accent={!isPro}>
        <Text variant="h2">Vídeo demonstrativo</Text>
        {isPro ? (
          <Text variant="small" style={styles.step}>
            {exercise.videoUrl ? 'Vídeo disponível para assinantes PRO.' : 'Vídeo em breve.'}
          </Text>
        ) : (
          <>
            <Text variant="small" style={styles.step}>
              O vídeo deste exercício está disponível no plano PRO.
            </Text>
            <Button title="Conhecer GoMove PRO" variant="outline" onPress={() => navigate('Pro')} />
          </>
        )}
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  sets: { marginTop: 8 },
  step: { marginTop: 10 }
});
