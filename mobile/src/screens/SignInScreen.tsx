import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../ui/theme';

interface Props {
  busy: boolean;
  onSubmit(name: string, email: string, password: string, isRegister: boolean): Promise<void>;
  onBack(): void;
}

export function SignInScreen({ busy, onSubmit, onBack }: Props) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit() {
    setError('');
    if (!email.includes('@') || password.length < 8 || (isRegister && name.trim().length < 2)) {
      setError(isRegister ? 'Add your name, a valid email, and a password of at least 8 characters.' : 'Enter a valid email and a password of at least 8 characters.');
      return;
    }
    try { await onSubmit(name.trim(), email.trim(), password, isRegister); }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not sign in. Try again.'); }
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
        <Pressable onPress={onBack}><Text style={styles.back}>←  Back to stays</Text></Pressable>
        <View style={styles.logo}><Text style={styles.logoText}>S</Text></View>
        <Text style={styles.eyebrow}>WELCOME TO STILLHOUSE</Text>
        <Text style={styles.title}>{isRegister ? 'Make yourself\nat home.' : 'Your next stay\nstarts here.'}</Text>
        <Text style={styles.copy}>{isRegister ? 'Create an account to find a room that feels right.' : 'Sign in to manage your reservations and find your next favorite place.'}</Text>
        <View style={styles.form}>
          {isRegister && <TextInput value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor={colors.muted} style={styles.input} autoCapitalize="words" />}
          <TextInput value={email} onChangeText={setEmail} placeholder="Email address" placeholderTextColor={colors.muted} style={styles.input} autoCapitalize="none" keyboardType="email-address" />
          <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.muted} style={styles.input} secureTextEntry />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Pressable onPress={submit} disabled={busy} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{isRegister ? 'Create account' : 'Sign in'}  →</Text>}
          </Pressable>
          <Pressable style={styles.switch} onPress={() => { setError(''); setIsRegister((value) => !value); }}>
            <Text style={styles.switchText}>{isRegister ? 'Already have an account? ' : 'New to Stillhouse? '}<Text style={styles.switchStrong}>{isRegister ? 'Sign in' : 'Create an account'}</Text></Text>
          </Pressable>
        </View>
        <View style={styles.note}><Text style={styles.noteText}>Thoughtful stays. A little more room to breathe.</Text></View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  screen: { flexGrow: 1, paddingHorizontal: 25, paddingTop: 18, paddingBottom: 25 },
  back: { color: colors.green, fontWeight: '700', fontSize: 13, paddingVertical: 10 },
  logo: { marginTop: 45, width: 48, height: 48, borderRadius: 16, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: colors.lime, fontWeight: '800', fontSize: 24 },
  eyebrow: { marginTop: 25, color: colors.green, letterSpacing: 2, fontSize: 10, fontWeight: '800' },
  title: { marginTop: 12, color: colors.ink, fontSize: 40, fontWeight: '700', letterSpacing: -1.3, lineHeight: 45 },
  copy: { marginTop: 13, color: colors.muted, fontSize: 14, lineHeight: 21, maxWidth: 330 },
  form: { marginTop: 26 },
  input: { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: 13, paddingHorizontal: 15, paddingVertical: 15, fontSize: 14, color: colors.ink, marginBottom: 11 },
  error: { color: colors.danger, lineHeight: 19, fontSize: 12, marginBottom: 12 },
  button: { backgroundColor: colors.green, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 4 },
  buttonPressed: { backgroundColor: colors.greenDark },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  switch: { alignItems: 'center', paddingVertical: 20 },
  switchText: { color: colors.muted, fontSize: 12 },
  switchStrong: { color: colors.green, fontWeight: '800' },
  note: { marginTop: 'auto', paddingTop: 25, alignItems: 'center' },
  noteText: { color: colors.muted, fontSize: 11, letterSpacing: 0.3 },
});
