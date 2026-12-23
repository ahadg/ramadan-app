// Sign in to Noor, with a Tariq account. Guests can skip it (see the guards in _layout).
// Once signed in, the app keeps working offline with the saved session.
//
// Noor uses Tariq's server, so a Tariq account works here too. Email and
// password, with a 6-digit code by email to prove the address of a new account
// or to choose a new password (the same flow as the Tariq app). Apple and Google
// are listed but not switched on yet. Development builds also get a Test login.
import { useEffect, useState } from 'react';
import { Platform, Pressable, TextInput, type TextInputProps, View } from 'react-native';
import { Card, GhostButton, GoldButton, Icon, type IconName, Row, Screen, T } from '@/components/ui';
import { LogoMark } from '@/components/Logo';
import { ApiError, apiBase } from '@/server/api';
import { useAccount } from '@/server/account';
import { useOnboarding } from '@/data/onboarding';
import { colors, fonts, radius } from '@/theme/tokens';

const errText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

function ProviderButton({ icon, label, onPress, soon }: { icon: IconName; label: string; onPress?: () => void; soon?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: soon }}
      disabled={soon}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1, opacity: soon ? 0.5 : pressed ? 0.8 : 1 })}
    >
      <Icon name={icon} size={22} color={colors.text} />
      <T v="bodyMd" style={{ flex: 1, fontFamily: fonts.semibold }}>{label}</T>
      {soon ? <T v="labelMd" color={colors.textFaint}>Coming soon</T> : null}
    </Pressable>
  );
}

const fieldStyle = { color: colors.text, fontFamily: fonts.semibold, fontSize: 16, paddingVertical: 12, paddingHorizontal: 14, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.glassStrokeStrong, backgroundColor: colors.glass1 } as const;

const Field = ({ style, ...p }: TextInputProps) => <TextInput placeholderTextColor={colors.textFaint} autoCapitalize="none" autoCorrect={false} {...p} style={[fieldStyle, style]} />;

/** Password box with an eye to show what was typed. `fresh` is for choosing a new one. */
function PasswordField({ fresh, ...p }: TextInputProps & { fresh?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <View style={{ justifyContent: 'center' }}>
      <Field accessibilityLabel="Password" secureTextEntry={!show} autoComplete={fresh ? 'new-password' : 'current-password'} textContentType={fresh ? 'newPassword' : 'password'} {...p} style={{ paddingRight: 48 }} />
      <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)} hitSlop={8} style={{ position: 'absolute', right: 14 }}>
        <Icon name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const TextLink = ({ before, label, onPress, disabled }: { before?: string; label: string; onPress: () => void; disabled?: boolean }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} hitSlop={6} style={{ alignSelf: 'center', paddingVertical: 4 }}>
    <T v="bodySm" color={colors.textMuted}>
      {before}
      <T v="bodySm" color={disabled ? colors.textFaint : colors.gold} style={{ fontFamily: fonts.semibold }}>{label}</T>
    </T>
  </Pressable>
);

type Mode = 'signin' | 'signup' | 'forgot';
/** The server lets you ask for another code after this many seconds. */
const RESEND_AFTER = 45;

/** Sign in, create an account, or choose a new password. The last two end with an emailed code. */
function EmailForm({ startMode = 'signin' }: { startMode?: 'signin' | 'signup' }) {
  const { emailSignIn, emailSignUp, resetPassword, sendCode } = useAccount();
  const [mode, setMode] = useState<Mode>(startMode);
  /** True once a code is on its way: the form then asks for it. */
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const address = email.trim();

  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setErr(null);
    try {
      await work();
    } catch (x) {
      setErr(errText(x));
      // A code that is used up or cancelled can be replaced at once.
      if (x instanceof ApiError && x.code === 'CODE_EXPIRED') {
        setCode('');
        setWait(0);
      }
    } finally {
      setBusy(false);
    }
  };
  const go = (next: Mode) => {
    setMode(next);
    setSent(false);
    setCode('');
    setErr(null);
    if (mode === 'forgot' || next === 'forgot') setPassword('');
  };
  const askCode = () =>
    run(async () => {
      await sendCode(mode === 'signup' ? 'signup' : 'reset', address);
      setCode('');
      setSent(true);
      setWait(RESEND_AFTER);
    });

  const start = () => {
    if (mode === 'signup' && !name.trim()) return setErr('Type your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setErr('Type a valid email address.');
    if (mode === 'signup' && password.length < 8) return setErr('Use at least 8 characters for your password.');
    if (mode === 'signin' && !password) return setErr('Type your password.');
    if (mode === 'signin') return run(() => emailSignIn(address, password)); // the app opens on its own once signed in
    askCode();
  };
  const finish = () => {
    if (code.length !== 6) return setErr('Type the 6-digit code from the email.');
    if (password.length < 8) return setErr('Use at least 8 characters for your password.');
    run(() => (mode === 'signup' ? emailSignUp(address, code, password, name) : resetPassword(address, code, password)));
  };

  if (sent) {
    return (
      <Card variant="raised" style={{ gap: 10 }}>
        <T v="headlineSm">Check your email</T>
        <T v="bodySm" color={colors.textMuted}>
          {mode === 'signup' ? 'We sent a 6-digit code to ' : 'If there is an account for this address, we sent a 6-digit code to '}
          <T v="bodySm" style={{ fontFamily: fonts.semibold }}>{address}</T>. It works for 10 minutes. Look in spam if you don’t see it.
        </T>
        <Field
          key="code"
          accessibilityLabel="6-digit code"
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
          placeholder="000000"
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          autoFocus
          style={{ fontSize: 26, letterSpacing: 10, textAlign: 'center' }}
        />
        {mode === 'forgot' ? <PasswordField fresh value={password} onChangeText={setPassword} placeholder="New password (8 or more characters)" onSubmitEditing={finish} /> : null}
        {err ? <T v="bodySm" color={colors.ember}>{err}</T> : null}
        <GoldButton label={busy ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Save password and sign in'} icon="check" onPress={finish} disabled={busy} />
        <TextLink before="No email? " label={wait ? `Send again in ${wait}s` : 'Send a new code'} onPress={askCode} disabled={busy || wait > 0} />
        <TextLink label="Change email address" onPress={() => go(mode)} disabled={busy} />
      </Card>
    );
  }

  const title = { signin: 'Sign in with email', signup: 'Create your account', forgot: 'Choose a new password' }[mode];
  const action = { signin: 'Sign in', signup: 'Continue', forgot: 'Email me a code' }[mode];
  return (
    <Card variant="raised" style={{ gap: 10 }}>
      <T v="headlineSm">{title}</T>
      {mode === 'forgot' ? <T v="bodySm" color={colors.textMuted}>Type the email address of your account and we’ll send you a code.</T> : null}
      {mode === 'signup' ? <Field key="name" accessibilityLabel="Your name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" autoComplete="name" textContentType="name" /> : null}
      <Field accessibilityLabel="Email" value={email} onChangeText={setEmail} placeholder="Email" autoComplete="email" keyboardType="email-address" textContentType={mode === 'signup' ? 'username' : 'emailAddress'} />
      {mode === 'forgot' ? null : (
        <PasswordField key={mode} fresh={mode === 'signup'} value={password} onChangeText={setPassword} placeholder={mode === 'signup' ? 'Password (8 or more characters)' : 'Password'} onSubmitEditing={start} />
      )}
      {err ? <T v="bodySm" color={colors.ember}>{err}</T> : null}
      <GoldButton label={busy ? 'One moment…' : action} icon={mode === 'signin' ? 'login' : mode === 'signup' ? 'arrow-right' : 'email-outline'} onPress={start} disabled={busy} />
      {mode === 'signin' ? <TextLink label="Forgot your password?" onPress={() => go('forgot')} disabled={busy} /> : null}
      {mode === 'signin' ? (
        <TextLink before="New here? " label="Create an account" onPress={() => go('signup')} disabled={busy} />
      ) : (
        <TextLink before={mode === 'signup' ? 'Already have an account? ' : undefined} label={mode === 'signup' ? 'Sign in' : 'Back to sign in'} onPress={() => go('signin')} disabled={busy} />
      )}
    </Card>
  );
}

/** Development only: signs in through the server's /auth/dev, as a free user or with Tariq+. */
function TestLogin() {
  const testSignIn = useAccount((a) => a.testSignIn);
  const [name, setName] = useState('');
  const [plus, setPlus] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const go = async () => {
    setBusy(true);
    setErr(null);
    try {
      await testSignIn(name, plus); // the app opens on its own once signed in
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const Tier = ({ on, label, sub }: { on: boolean; label: string; sub: string }) => {
    const picked = plus === on;
    return (
      <Pressable accessibilityRole="radio" accessibilityState={{ checked: picked }} onPress={() => setPlus(on)} style={{ flex: 1, gap: 2, padding: 12, borderRadius: radius.lg, borderWidth: 1, borderColor: picked ? colors.gold : colors.glassStrokeStrong, backgroundColor: picked ? colors.goldSoft : 'transparent' }}>
        <T v="bodyMd" style={{ fontFamily: fonts.semibold }} color={picked ? colors.gold : colors.text}>{label}</T>
        <T v="bodySm" color={colors.textMuted}>{sub}</T>
      </Pressable>
    );
  };
  return (
    <Card variant="raised" style={{ gap: 10, borderStyle: 'dashed', borderColor: colors.emeraldStroke }}>
      <Row gap={8}>
        <Icon name="flask-outline" size={20} color={colors.emeraldBright} />
        <T v="headlineSm">Test login</T>
      </Row>
      <T v="bodySm" color={colors.textMuted}>Development builds only. The same name always signs in to the same test account, so use a different name on each phone to test friends and chat.</T>
      <TextInput accessibilityLabel="Test account name" value={name} onChangeText={setName} placeholder="Name, e.g. Zayd" placeholderTextColor={colors.textFaint} autoCapitalize="words" autoCorrect={false} onSubmitEditing={go} style={fieldStyle} />
      <Row gap={8}>
        <Tier on={false} label="Free" sub="Server says no Tariq+" />
        <Tier on label="Tariq+" sub="Sync, streaks, chat" />
      </Row>
      <GoldButton label={busy ? 'Signing in…' : `Sign in as ${plus ? 'Tariq+' : 'free'} user`} icon="login" onPress={go} disabled={busy || !name.trim()} />
      {err ? <T v="bodySm" color={colors.ember}>{err}</T> : null}
      <T v="bodySm" color={colors.textFaint}>Server: {apiBase()}</T>
    </Card>
  );
}

export default function SignIn() {
  // Right after onboarding, open the form the person picked there ("Create my account" or "Sign in").
  const mode = useOnboarding((o) => o.startMode);
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 10, paddingTop: 32, paddingBottom: 8 }}>
        <LogoMark size={56} />
        <T v="headlineLg" style={{ textAlign: 'center' }}>Welcome to Noor</T>
        <T v="bodySm" color={colors.textMuted} style={{ textAlign: 'center' }}>Already use Tariq? Sign in with the same account. Everything for Ramadan works offline once you’re in.</T>
      </View>
      <EmailForm startMode={mode === 'signup' ? 'signup' : 'signin'} />
      <Row gap={10} style={{ paddingVertical: 4 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.glassStroke }} />
        <T v="labelMd" color={colors.textFaint}>or</T>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.glassStroke }} />
      </Row>
      {Platform.OS === 'ios' ? <ProviderButton icon="apple" label="Continue with Apple" soon /> : null}
      <ProviderButton icon="google" label="Continue with Google" soon />
      <GhostButton label="Continue without an account" onPress={() => useOnboarding.setState({ guest: true })} />
      <T v="bodySm" color={colors.textFaint} style={{ textAlign: 'center' }}>Friends, messages and backup need an account. You can sign in later from your profile.</T>
      {__DEV__ ? <TestLogin /> : null}
    </Screen>
  );
}
