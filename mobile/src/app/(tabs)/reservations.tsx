import React, { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { apiRequest } from '../../api/client';
import { ReservationsScreen } from '../../screens/ReservationsScreen';
import type { Reservation } from '../../types';
import { useSession } from '../../context/SessionContext';

export default function ReservationsRoute() {
  const router = useRouter();
  const { user, token } = useSession();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!token || user?.role !== 'guest') { setReservations([]); return; }
    setLoading(true);
    setError('');
    try {
      const result = await apiRequest<{ reservations: Reservation[] }>('/reservations/mine', {}, token);
      setReservations(result.reservations);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Reservations could not be loaded.');
    } finally { setLoading(false); }
  }, [token, user?.role]);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  async function cancel(id: string) {
    if (!token) return;
    try {
      await apiRequest('/reservations/' + id + '/cancel', { method: 'PATCH' }, token);
      await refresh();
    } catch (issue) {
      Alert.alert('Could not cancel', issue instanceof Error ? issue.message : 'Please try again.');
    }
  }

  return <SafeAreaView style={{ flex: 1 }} edges={['top']}><ReservationsScreen reservations={reservations} loading={loading} error={error} user={user?.role === 'guest' ? user : null} onSignIn={() => router.push('/login')} onCancel={cancel} onRefresh={refresh} /></SafeAreaView>;
}
