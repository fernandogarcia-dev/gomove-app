import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { api } from '../api/endpoints';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Button';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

const STEPS = [
  {
    key: 'painRegions',
    title: 'Onde você sente mais desconforto?',
    multi: true,
    options: [
      { id: 'neck', label: 'Pescoço' },
      { id: 'shoulders', label: 'Ombros' },
      { id: 'back', label: 'Costas' },
      { id: 'hips', label: 'Quadril' },
      { id: 'knees', label: 'Joelhos' },
      { id: 'none', label: 'Sem dor específica' }
    ]
  },
  {
    key: 'goal',
    title: 'Qual é o seu objetivo principal?',
    multi: false,
    options: [
      { id: 'pain_relief', label: 'Aliviar dores' },
      { id: 'mobility', label: 'Melhorar mobilidade' },
      { id: 'strength', label: 'Ganhar força' },
      { id: 'consistency', label: 'Criar o hábito' }
    ]
  },
  {
    key: 'frequency',
    title: 'Quantos dias por semana você consegue treinar?',
    multi: false,
    options: [
      { id: '2', label: '2 dias' },
      { id: '3', label: '3 dias' },
      { id: '4', label: '4 dias' },
      { id: '5', label: '5 dias ou mais' }
    ]
  }
];

export function QuestionnaireScreen() {
  const { navigate, resetTo, setFlow } = useApp();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({
    painRegions: [],
    goal: null,
    frequency: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const step = STEPS[stepIndex];
  const progressLabel = `Passo ${stepIndex + 1} de ${STEPS.length}`;

  const canContinue = useMemo(() => {
    const value = answers[step.key];
    if (step.multi) return Array.isArray(value) && value.length > 0;
    return Boolean(value);
  }, [answers, step]);

  function toggleOption(optionId) {
    setError('');
    if (step.multi) {
      setAnswers((current) => {
        const selected = current.painRegions || [];
        const exists = selected.includes(optionId);
        let next = exists
          ? selected.filter((id) => id !== optionId)
          : [...selected, optionId];

        if (optionId === 'none') next = ['none'];
        if (optionId !== 'none') next = next.filter((id) => id !== 'none');

        return { ...current, painRegions: next };
      });
      return;
    }

    setAnswers((current) => ({ ...current, [step.key]: optionId }));
  }

  async function finish() {
    setLoading(true);
    setError('');
    try {
      const payload = {
        painRegions: answers.painRegions.filter((id) => id !== 'none'),
        goal: answers.goal,
        frequency: Number(answers.frequency)
      };
      setFlow({ questionnaireAnswers: payload });
      const created = await api.createPlanFromQuestionnaire(payload);
      const planId = created.planId || created.id || created.plan?.id;
      if (planId) setFlow({ planId });
      resetTo('Plan', { planId });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function onNext() {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((current) => current + 1);
      return;
    }
    finish();
  }

  return (
    <AppScreen>
      <Header title="Seu plano" onBack={stepIndex > 0 ? () => setStepIndex((current) => current - 1) : undefined} />
      <Text variant="tiny" color={colors.primary}>{progressLabel}</Text>
      <Text variant="title" style={styles.title}>{step.title}</Text>

      <View style={styles.options}>
        {step.options.map((option) => {
          const selected = step.multi
            ? answers.painRegions.includes(option.id)
            : answers[step.key] === option.id;

          return (
            <Pressable
              key={option.id}
              onPress={() => toggleOption(option.id)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text color={selected ? colors.primaryDark : colors.text}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text variant="small" color={colors.danger} center style={styles.error}>{error}</Text> : null}

      <Button
        title={stepIndex === STEPS.length - 1 ? 'Criar meu plano' : 'Continuar'}
        loading={loading}
        disabled={!canContinue}
        onPress={onNext}
      />
      <Button title="Cancelar" variant="muted" onPress={() => navigate('Home')} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 10, marginBottom: 8 },
  options: { marginTop: 8 },
  option: {
    marginTop: 10,
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    justifyContent: 'center'
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.cardSoft
  },
  error: { marginTop: 12 }
});
