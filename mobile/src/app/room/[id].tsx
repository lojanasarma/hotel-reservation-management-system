import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { apiRequest } from '../../api/client';
import { RoomDetailsScreen } from '../../screens/RoomDetailsScreen';
import type { Room } from '../../types';
import { useSession } from '../../context/SessionContext';
import { colors } from '../../ui/theme';

export default function RoomRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, token } = useSession();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{ room: Room }>('/rooms/' + id)
      .then((result) => { if (active) setRoom(result.room); })
      .catch((issue) => { if (active) setError(issue instanceof Error ? issue.message : 'Room details could not be loaded.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  async function reserve(values: { roomId: string; checkIn: string; checkOut: string; guestCount: number }) {
    if (!token) {
      router.push('/login');
      throw new Error('Sign in to request a room.');
    }
    setBusy(true);
    try {
      await apiRequest('/reservations', { method: 'POST', body: JSON.stringify(values) }, token);
      router.replace('/(tabs)/reservations');
    } finally { setBusy(false); }
  }

  if (loading) return <SafeAreaView style={styles.state} edges={['top']}><ActivityIndicator color={colors.green} /><Text style={styles.stateText}>Loading room details…</Text></SafeAreaView>;
  if (error || !room) return (
    <SafeAreaView style={styles.state} edges={['top']}>
      <Text style={styles.error}>{error || 'Room not found.'}</Text>
      <Pressable onPress={() => router.back()}><Text style={styles.back}>←  Back</Text></Pressable>
    </SafeAreaView>
  );

  return <SafeAreaView style={{ flex: 1 }} edges={['top']}><RoomDetailsScreen room={room} signedIn={Boolean(user)} busy={busy} onBack={() => router.back()} onSignIn={() => router.push('/login')} onReserve={reserve} /></SafeAreaView>;
}

const styles = StyleSheet.create({
  state: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 25 },
  stateText: { color: colors.muted, fontSize: 12 },
  error: { color: colors.danger, fontSize: 13, textAlign: 'center' },
  back: { color: colors.green, fontWeight: '800', fontSize: 13, padding: 10 },
});
