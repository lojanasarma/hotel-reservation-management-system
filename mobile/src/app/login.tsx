import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SignInScreen } from '../screens/SignInScreen';
import { useSession } from '../context/SessionContext';

export default function LoginRoute() {
  const router = useRouter();
  const { signIn, signUp } = useSession();
  const [busy, setBusy] = useState(false);

  async function submit(name: string, email: string, password: string, isRegister: boolean) {
    setBusy(true);
    try {
      if (isRegister) await signUp(name, email, password);
      else await signIn(email, password);
      router.back();
    } finally { setBusy(false); }
  }

  return <SafeAreaView style={{ flex: 1 }} edges={['top']}><SignInScreen busy={busy} onSubmit={submit} onBack={() => router.back()} /></SafeAreaView>;
}
