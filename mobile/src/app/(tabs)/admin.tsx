import React, { useCallback, useState } from 'react';
import { Redirect, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '../../api/client';
import { AdminScreen, type RoomForm } from '../../screens/AdminScreen';
import type { Reservation, Room } from '../../types';
import { useSession } from '../../context/SessionContext';

export default function AdminRoute() {
  const { user, token } = useSession();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!token || user?.role !== 'admin') return;
    setLoading(true);
    setError('');
    try {
      const [roomResult, reservationResult] = await Promise.all([
        apiRequest<{ rooms: Room[] }>('/rooms?limit=40'),
        apiRequest<{ reservations: Reservation[] }>('/reservations/admin/all', {}, token),
      ]);
      setRooms(roomResult.rooms);
      setReservations(reservationResult.reservations);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Admin data could not be loaded.');
    } finally { setLoading(false); }
  }, [token, user?.role]);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  if (!user || user.role !== 'admin') return <Redirect href="/(tabs)" />;

  async function saveRoom(form: RoomForm, id?: string) {
    if (!token) throw new Error('Admin sign-in is required.');
    const body = new FormData();
    body.append('roomNumber', form.roomNumber.trim());
    body.append('roomType', form.roomType);
    body.append('pricePerNight', form.pricePerNight);
    body.append('capacity', form.capacity);
    body.append('description', form.description.trim());
    body.append('amenities', JSON.stringify(form.amenities.split(',').map((value) => value.trim()).filter(Boolean)));
    if (form.imageUrl.trim()) body.append('imageUrl', form.imageUrl.trim());
    if (form.image) {
      body.append('image', {
        uri: form.image.uri,
        name: form.image.fileName || 'room-image.jpg',
        type: form.image.mimeType || 'image/jpeg',
      } as unknown as Blob);
    }
    await apiRequest(id ? '/rooms/' + id : '/rooms', { method: id ? 'PATCH' : 'POST', body }, token);
    await refresh();
  }

  async function deactivateRoom(id: string) {
    if (!token) return;
    await apiRequest('/rooms/' + id, { method: 'DELETE' }, token);
    await refresh();
  }

  async function decideReservation(id: string, status: 'approved' | 'rejected') {
    if (!token) return;
    await apiRequest('/reservations/admin/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status }) }, token);
    await refresh();
  }

  return <SafeAreaView style={{ flex: 1 }} edges={['top']}><AdminScreen rooms={rooms} reservations={reservations} loading={loading} error={error} onRefresh={refresh} onSaveRoom={saveRoom} onDeactivateRoom={deactivateRoom} onDecide={decideReservation} /></SafeAreaView>;
}
