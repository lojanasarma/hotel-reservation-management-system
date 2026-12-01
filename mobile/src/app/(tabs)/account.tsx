import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '../../context/SessionContext';
import { colors } from '../../ui/theme';

export default function AccountRoute() {
  const router = useRouter();
  const { user, signOut } = useSession();

  if (!user) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <Text style={styles.eyebrow}>YOUR STILLHOUSE ACCOUNT</Text>
        <Text style={styles.title}>A place for your stays.</Text>
        <Text style={styles.copy}>Sign in to keep your reservations and account details together.</Text>
        <Pressable style={styles.primary} onPress={() => router.push('/login')}><Text style={styles.primaryText}>Sign in or create an account  →</Text></Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Text style={styles.eyebrow}>YOUR STILLHOUSE ACCOUNT</Text>
      <View style={styles.avatar}><Text style={styles.avatarText}>{user.name.slice(0, 1).toUpperCase()}</Text></View>
      <Text style={styles.title}>{user.name}</Text>
      <Text style={styles.copy}>{user.email}</Text>
      <View style={styles.rolePill}><Text style={styles.roleText}>{user.role === 'admin' ? 'HOTEL ADMIN' : 'GUEST ACCOUNT'}</Text></View>
      {user.role === 'admin' ? (
        <Pressable style={styles.primary} onPress={() => router.push('/(tabs)/admin')}><Text style={styles.primaryText}>Open front desk  →</Text></Pressable>
      ) : (
        <Pressable style={styles.primary} onPress={() => router.push('/(tabs)/reservations')}><Text style={styles.primaryText}>View my stays  →</Text></Pressable>
      )}
      <Pressable onPress={() => signOut()} style={styles.signOut}><Text style={styles.signOutText}>Sign out</Text></Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', paddingHorizontal: 25, paddingTop: 70, backgroundColor: colors.background },
  eyebrow: { color: colors.green, fontSize: 9, letterSpacing: 1.4, fontWeight: '800' },
  avatar: { width: 76, height: 76, borderRadius: 26, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginTop: 23 },
  avatarText: { color: colors.lime, fontSize: 30, fontWeight: '800' },
  title: { color: colors.ink, fontSize: 25, fontWeight: '700', marginTop: 17, textAlign: 'center' },
  copy: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 7, textAlign: 'center' },
  rolePill: { backgroundColor: colors.paleGreen, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, marginTop: 15 },
  roleText: { color: colors.green, fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  primary: { alignSelf: 'stretch', backgroundColor: colors.green, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 30 },
  primaryText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  signOut: { padding: 14, marginTop: 6 },
  signOutText: { color: colors.danger, fontSize: 12, fontWeight: '700' },
});
