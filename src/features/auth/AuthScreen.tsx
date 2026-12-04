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
import { colors, radius, spacing } from '@/theme';

type Mode = 'signIn' | 'signUp';

export function AuthScreen({ onAuthenticated }: { onAuthenticated: () => void }) {
  const { t } = useTranslation();
  const { isMobile } = useLayoutMode();
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setInfo(null);
    const trimmed = email.trim();
    if (!trimmed || password.length < 6) {
      setError(t('auth.invalidCredentials'));
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signIn') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmed,
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        onAuthenticated();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmed,
        password,
      });
      if (signUpError) {
        const already =
          /already|registered|exists/i.test(signUpError.message) ||
          signUpError.code === 'user_already_exists';
        setError(already ? t('auth.accountExists') : signUpError.message);
        if (already) {
          setMode('signIn');
        }
        return;
      }
      if (data.session) {
        onAuthenticated();
        return;
      }

      // Duplicate emails often return no session (and empty identities). Detect without staying signed in.
      const emptyIdentities = !data.user?.identities?.length;
      const { data: signedIn } = await supabase.auth.signInWithPassword({
        email: trimmed,
        password,
      });
      if (signedIn.session) {
        await supabase.auth.signOut();
        setError(t('auth.accountExists'));
        setMode('signIn');
        return;
      }
      if (emptyIdentities || data.user) {
        setError(t('auth.accountExists'));
        setMode('signIn');
        return;
      }
      setInfo(t('auth.checkEmail'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={[styles.layout, !isMobile && styles.desktop]}>
        <ImageBackground source={require('../../../assets/lifequest-quest-world.png')}
          resizeMode="cover" style={[styles.hero, !isMobile && styles.heroDesktop]}>
          <View style={styles.heroOverlay} />
          <AppText variant="title" color={colors.ink} style={styles.wordmark}>LifeQuest</AppText>
          <AppText
            variant="display"
            color={colors.ink}
            style={[styles.statement, isMobile ? styles.statementMobile : null]}
          >
            {t('auth.heroTitle')}
          </AppText>
        </ImageBackground>
        <Panel style={[styles.form, !isMobile && styles.formDesktop]}>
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
            placeholder={t('auth.passwordPlaceholder')}
            secureTextEntry
            value={password}
          />
          {error ? (
            <AppText variant="caption" color={colors.danger}>
              {error}
            </AppText>
          ) : null}
          {info ? (
            <AppText variant="caption" color={colors.sage}>
              {info}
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
            label={t(mode === 'signIn' ? 'auth.needAccount' : 'auth.haveAccount')}
            tone="secondary"
            onPress={() => {
              setMode(mode === 'signIn' ? 'signUp' : 'signIn');
              setError(null);
              setInfo(null);
            }}
          />
        </Panel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  layout: { gap: spacing.xl },
  desktop: { flexDirection: 'row', marginVertical: spacing.xxxl },
  hero: {
    minHeight: 178, padding: spacing.lg, justifyContent: 'space-between',
    backgroundColor: colors.goldBright, borderRadius: radius.sm, overflow: 'hidden',
    borderWidth: 2, borderColor: colors.arcadeLilac, boxShadow: `4px 4px 0px ${colors.arcadeCoral}`,
  },
  heroDesktop: { flex: 1.1, minHeight: 470, padding: spacing.xxl },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(47, 29, 107, 0.64)' },
  wordmark: { fontSize: 32, lineHeight: 36 },
  statement: { maxWidth: 400, marginTop: spacing.xxl },
  statementMobile: { fontSize: 34, lineHeight: 37, marginTop: spacing.lg },
  form: { justifyContent: 'center', gap: spacing.lg },
  formDesktop: { flex: 1, padding: spacing.xxl },
});
