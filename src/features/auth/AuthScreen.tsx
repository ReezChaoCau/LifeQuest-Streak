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
import { ThemePicker } from '@/features/settings/ThemePicker';
import { useLayoutMode } from '@/layout/useLayoutMode';
import { createThemedStyles, spacing, useGameTheme } from '@/theme';

type Mode = 'signIn' | 'signUp';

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
          <ThemePicker />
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
