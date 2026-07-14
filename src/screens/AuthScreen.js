import React, { useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { api } from '../api/endpoints';
import { BrandLogo } from '../components/BrandLogo';
import { AppScreen } from '../components/AppScreen';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Header } from '../components/Header';
import { Text } from '../components/Text';
import { TextField } from '../components/TextField';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function getAuthRedirectUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return window.location.origin;
  }

  return 'gomove://auth/callback';
}

export function AuthScreen({ params }) {
  const { replace, setPendingNext, linkingMessage } = useApp();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(params?.error || '');
  const submittingRef = useRef(false);
  const next = params?.next || 'Home';
  const normalizedEmail = email.trim().toLowerCase();

  async function sendMagicLink() {
    if (loading || submittingRef.current) return;

    if (!normalizedEmail) {
      setError('Informe seu e-mail.');
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      setError('Informe um e-mail válido.');
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setError('');
    setPendingNext(next);

    try {
      const sent = await api.magicLinks({
        email: normalizedEmail,
        redirectUrl: getAuthRedirectUrl(),
        device: {
          deviceId: Platform.OS === 'web' ? 'web-browser' : 'expo-dev-client',
          platform: Platform.OS
        }
      });

      replace('MagicLinkPending', {
        email: normalizedEmail,
        magicLinkId: sent.magicLinkId,
        next
      });
    } catch (e) {
      setError(e.message);
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <AppScreen>
      <BrandLogo width={220} style={styles.logo} />
      <Header title="Entrar" back={false} />
      <Text variant="title" center>Acesso em 30 segundos</Text>
      <Text variant="small" center style={styles.sub}>
        Sem senha. Um link único chega no seu e-mail.
      </Text>
      <TextField
        label="E-MAIL"
        value={email}
        onChangeText={setEmail}
        placeholder="seu@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!loading}
        returnKeyType="send"
        blurOnSubmit={false}
        onSubmitEditing={sendMagicLink}
      />
      <Card accent>
        <Text variant="small" color={colors.primary}>Movimento com segurança</Text>
        <Text variant="tiny">SSL · Link único · Expira automaticamente</Text>
      </Card>
      {linkingMessage ? (
        <Text variant="small" color={colors.primary} center style={styles.error}>{linkingMessage}</Text>
      ) : null}
      {error ? (
        <Text variant="small" color={colors.danger} center style={styles.error}>{error}</Text>
      ) : null}
      <Button
        title="Enviar link de acesso"
        loading={loading}
        disabled={!isValidEmail(normalizedEmail)}
        onPress={sendMagicLink}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  logo: { marginBottom: 20 },
  sub: { marginTop: 8, marginBottom: 16 },
  error: { marginTop: 12 }
});
