import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '../api/endpoints';
import { AppScreen } from '../components/AppScreen';
import { BottomNav } from '../components/BottomNav';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { LoadingState, ErrorState } from '../components/StateViews';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

export function PlanScreen({ params }) {
  const { navigate, flow, setFlow } = useApp();
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [markingId, setMarkingId] = useState(null);

  async function load() {
    setError('');
    try {
      let data;
      const planId = params?.planId || flow.planId;
      if (planId) {
        data = await api.planById(planId);
      } else {
        data = await api.activePlan();
      }

      const resolved = data.plan || data;
      setPlan(resolved);
      if (resolved?.id) setFlow({ planId: resolved.id });
    } catch (e) {
      setError(e.message);
      setPlan(null);
    }
  }

  useEffect(() => {
    load();
  }, [params?.planId]);

  async function markComplete(day, exercise) {
    const planId = plan?.id || flow.planId;
    if (!planId) return;

    const key = `${day?.dayNumber || day?.id}-${exercise?.id || exercise?.exerciseId}`;
    setMarkingId(key);
    try {
      await api.markCompletion(planId, {
        dayNumber: day?.dayNumber || day?.day,
        exerciseId: exercise?.id || exercise?.exerciseId,
        completed: true
      });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setMarkingId(null);
    }
  }

  if (!plan && !error) {
    return (
      <AppScreen scroll={false} bottomNav={<BottomNav active="plan" />}>
        <LoadingState text="Carregando seu plano..." />
      </AppScreen>
    );
  }

  if (error && !plan) {
    return (
      <AppScreen bottomNav={<BottomNav active="plan" />}>
        <Header title="Plano" back={false} />
        <ErrorState message={error} onRetry={load} />
        <Button title="Criar plano" onPress={() => navigate('Questionnaire')} />
      </AppScreen>
    );
  }

  const days = plan.days || plan.week || [];

  return (
    <AppScreen bottomNav={<BottomNav active="plan" />}>
      <Header title="Meu plano" back={false} />
      <Text variant="small" style={styles.sub}>
        {plan.title || 'Plano personalizado'} · {plan.frequency ? `${plan.frequency}x/semana` : 'Sob medida'}
      </Text>

      {days.length ? days.map((day, dayIndex) => {
        const exercises = day.exercises || day.items || [];
        return (
          <Card key={day.id || day.dayNumber || dayIndex}>
            <Text variant="h2">Dia {day.dayNumber || dayIndex + 1}</Text>
            <Text variant="small" style={styles.dayMeta}>
              {day.title || day.focus || 'Sessão do dia'}
            </Text>
            {exercises.map((exercise, exerciseIndex) => {
              const exerciseId = exercise.id || exercise.exerciseId || exerciseIndex;
              const key = `${day.dayNumber || day.id}-${exerciseId}`;
              const completed = Boolean(exercise.completed || exercise.isCompleted);
              return (
                <View key={key} style={styles.exerciseRow}>
                  <View style={styles.exerciseCopy}>
                    <Text>{exercise.title || exercise.name}</Text>
                    <Text variant="tiny">
                      {exercise.sets ? `${exercise.sets} séries` : 'Exercício'}
                      {exercise.reps ? ` · ${exercise.reps} reps` : ''}
                    </Text>
                  </View>
                  <Button
                    title={completed ? 'Feito' : 'Concluir'}
                    variant={completed ? 'muted' : 'primary'}
                    disabled={completed}
                    loading={markingId === key}
                    style={styles.completeBtn}
                    onPress={() => markComplete(day, exercise)}
                  />
                </View>
              );
            })}
          </Card>
        );
      }) : (
        <Card>
          <Text variant="small">Seu plano ainda não tem dias configurados.</Text>
          <Button title="Refazer questionário" onPress={() => navigate('Questionnaire')} />
        </Card>
      )}

      {error ? <Text variant="small" color={colors.danger} center style={styles.error}>{error}</Text> : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  sub: { marginBottom: 4 },
  dayMeta: { marginTop: 4, marginBottom: 8 },
  exerciseRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  exerciseCopy: { flex: 1 },
  completeBtn: { marginTop: 0, minHeight: 40, paddingHorizontal: 12 },
  error: { marginTop: 12 }
});
