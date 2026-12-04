import { useState } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { supabase } from '@/data/supabase/client';
import { LanguagePicker } from '@/features/settings/LanguagePicker';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

type Mode = 'signIn' | 'signUp';
type AuthErrorKey = 'invalidEmail' | 'passwordRequired' | 'invalidCredentials' | 'loginRejected'
  | 'emailNotConfirmed' | 'tooManyAttempts' | 'accountExists' | 'authUnavailable';

function authErrorKey(error: { code?: string; status?: number }): AuthErrorKey {
  if (error.status === 429) return 'tooManyAttempts';
  switch (error.code) {
    case 'invalid_credentials': return 'loginRejected';
    case 'email_not_confirmed': return 'emailNotConfirmed';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit': return 'tooManyAttempts';
    case 'email_address_invalid': return 'invalidEmail';
    case 'weak_password': return 'invalidCredentials';
    case 'email_exists':
    case 'user_already_exists': return 'accountExists';
    default: return 'authUnavailable';
  }
}

export function AuthScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const { id, colors } = useGameTheme();
  const styles = stylesByTheme[id];
  const { t } = useTranslation();
  const { isMobile } = useLayoutMode();
  const classic = id === 'classic';
  const twoColumns = !classic && !isMobile;
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    setError(null);
    setPendingConfirmation(false);
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('invalidEmail');
      return;
    }
    if (!password) {
      setError('passwordRequired');
      return;
    }
    if (mode === 'signUp' && password.length < 6) {
      setError('invalidCredentials');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signIn') {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (signInError) {
          setError(authErrorKey(signInError));
          return;
        }
        if (data.session) onAuthenticated();
        else setError('authUnavailable');
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
      });
      if (signUpError) {
        const key = authErrorKey(signUpError);
        setError(key);
        if (key === 'accountExists') {
          setMode('signIn');
        }
        return;
      }
      if (data.session) {
        onAuthenticated();
        return;
      }

      // A successful sign-up without a session can require email confirmation.
      // Supabase may also return an obfuscated user for a duplicate email.
      setMode('signIn');
      setPendingConfirmation(true);
    } catch {
      setError('authUnavailable');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen width={classic ? 'form' : 'page'}>
      <View style={[styles.layout, twoColumns && styles.desktop]}>
        {classic ? (
          <View style={styles.classicHero}>
            <AppText variant="display" color={colors.goldBright}>LifeQuest</AppText>
            <AppText variant="body">{t('auth.heroTitle')}</AppText>
          </View>
        ) : (
          <ImageBackground source={require('../../../assets/lifequest-quest-world.png')}
            resizeMode="cover" style={[styles.hero, twoColumns && styles.heroDesktop]}>
            <View style={styles.heroOverlay} />
            <AppText variant={id === 'arcade' ? 'title' : 'heading'} color={colors.ink} style={styles.wordmark}>LifeQuest</AppText>
            <AppText
              variant="display"
              color={colors.ink}
              style={[styles.statement, isMobile ? styles.statementMobile : null]}
            >
              {t('auth.heroTitle')}
            </AppText>
          </ImageBackground>
        )}
        <Panel style={[styles.form, twoColumns && styles.formDesktop]}>
          <AppText variant="title">{t(mode === 'signIn' ? 'auth.signIn' : 'auth.signUp')}</AppText>
          <AppText variant="caption">{t(mode === 'signIn' ? 'auth.signInBody' : 'auth.signUpBody')}</AppText>
          <LanguagePicker />
          <TextField
            autoCapitalize="none"
            keyboardType="email-address"
            label={t('auth.email')}
            onChangeText={setEmail}
            placeholder={t('auth.emailPlaceholder')}
            value={email}
          />
          <TextField
            autoCapitalize="none"
            label={t('auth.password')}
            onChangeText={setPassword}
            placeholder={t(mode === 'signUp' ? 'auth.passwordPlaceholder' : 'auth.password')}
            secureTextEntry
            value={password}
          />
          {error ? (
            <AppText variant="caption" color={colors.danger}>
              {t(`auth.${error}`)}
            </AppText>
          ) : null}
          {pendingConfirmation ? (
            <AppText variant="caption" color={colors.sage}>
              {t('auth.checkEmail')}
            </AppText>
          ) : null}
          <Button
            disabled={busy}
            label={busy ? t('auth.working') : t(mode === 'signIn' ? 'auth.signIn' : 'auth.signUp')}
            onPress={() => {
              void submit();
            }}
          />
          <Button
            disabled={busy}
            label={t(mode === 'signIn' ? 'auth.needAccount' : 'auth.haveAccount')}
            tone="secondary"
            onPress={() => {
              setMode(mode === 'signIn' ? 'signUp' : 'signIn');
              setError(null);
              setPendingConfirmation(false);
            }}
          />
        </Panel>
      </View>
    </Screen>
  );
}

const stylesByTheme = createThemedStyles(({ id, colors, radius }) => StyleSheet.create({
  layout: { gap: spacing.xl },
  desktop: { flexDirection: 'row', marginVertical: spacing.xxxl },
  classicHero: { gap: spacing.sm, paddingVertical: spacing.lg },
  hero: {
    minHeight: 178, padding: spacing.lg, justifyContent: 'space-between',
    backgroundColor: colors.goldBright, borderRadius: id === 'arcade' ? radius.sm : 18, overflow: 'hidden',
    borderWidth: id === 'arcade' ? 2 : 0, borderColor: colors.accent,
    boxShadow: id === 'arcade' ? `4px 4px 0px ${colors.highlight}` : undefined,
  },
  heroDesktop: { flex: 1.1, minHeight: 470, padding: spacing.xxl },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: id === 'arcade' ? 'rgba(47, 29, 107, 0.64)' : 'rgba(9, 43, 100, 0.64)' },
  wordmark: id === 'arcade' ? { fontSize: 32, lineHeight: 36 } : {},
  statement: { maxWidth: 400, marginTop: spacing.xxl },
  statementMobile: { fontSize: id === 'arcade' ? 34 : 28, lineHeight: id === 'arcade' ? 37 : 34, marginTop: spacing.lg },
  form: { justifyContent: 'center', gap: spacing.lg },
  formDesktop: { flex: 1, padding: spacing.xxl },
}));
