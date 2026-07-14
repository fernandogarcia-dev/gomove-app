import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { colors } from '../theme/colors';

const PLANS = [
  {
    id: 'monthly',
    title: 'Mensal',
    price: 'R$ 29,90',
    detail: 'Cobrado todo mês · Cancele quando quiser'
  },
  {
    id: 'yearly',
    title: 'Anual',
    price: 'R$ 199,90',
    detail: '2 meses grátis · Melhor custo-benefício'
  }
];

export function ProScreen() {
  const [selected, setSelected] = useState('yearly');

  return (
    <AppScreen>
      <Header title="GoMove PRO" />
      <Text variant="title" center>Treine com vídeo e progresso avançado</Text>
      <Text variant="small" center style={styles.sub}>
        Desbloqueie demonstrações em vídeo, planos avançados e acompanhamento completo.
      </Text>

      {PLANS.map((plan) => {
        const active = selected === plan.id;
        return (
          <Pressable key={plan.id} onPress={() => setSelected(plan.id)}>
            <Card style={[styles.planCard, active && styles.planCardActive]}>
              <View style={styles.planRow}>
                <View>
                  <Text variant="h2">{plan.title}</Text>
                  <Text variant="small" style={styles.detail}>{plan.detail}</Text>
                </View>
                <Text variant="h2" color={colors.primary}>{plan.price}</Text>
              </View>
            </Card>
          </Pressable>
        );
      })}

      <Button title="Em breve" disabled onPress={() => {}} />
      <Text variant="tiny" center style={styles.footer}>
        Assinaturas serão liberadas em breve. Enquanto isso, use o plano gratuito.
      </Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: 10, marginBottom: 8 },
  planCard: { marginTop: 12 },
  planCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.cardSoft
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12
  },
  detail: { marginTop: 6, maxWidth: 210 },
  footer: { marginTop: 14 }
});
