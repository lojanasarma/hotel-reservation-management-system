import React, { useCallback, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { apiRequest } from '../../api/client';
import { HomeScreen } from '../../screens/HomeScreen';
import type { Room } from '../../types';
import { useSession } from '../../context/SessionContext';

export default function ExploreRoute() {
  const router = useRouter();
  const { user } = useSession();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchRooms = useCallback(async (query: string, type?: string) => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (type) params.set('type', type);
    try {
      const search = params.toString();
      const result = await apiRequest<{ rooms: Room[] }>('/rooms' + (search ? '?' + search : ''));
      setRooms(result.rooms);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Rooms could not be loaded.');
    } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { searchRooms('', undefined); }, [searchRooms]));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F4EE' }} edges={['top']}>
    <HomeScreen
      rooms={rooms}
      loading={loading}
      error={error}
      user={user}
      onSearch={searchRooms}
      onRoom={(room) => router.push(('/room/' + room._id) as never)}
      onAuth={() => router.push('/login')}
      onReservations={() => router.push('/(tabs)/account')}
    />
    </SafeAreaView>
  );
}
