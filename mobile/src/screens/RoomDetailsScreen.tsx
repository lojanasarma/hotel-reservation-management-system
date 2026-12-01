import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Room } from '../types';
import { colors } from '../ui/theme';

interface Props {
  room: Room;
  signedIn: boolean;
  busy: boolean;
  onBack(): void;
  onSignIn(): void;
  onReserve(values: { roomId: string; checkIn: string; checkOut: string; guestCount: number }): Promise<void>;
}

function toDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function RoomDetailsScreen({ room, signedIn, busy, onBack, onSignIn, onReserve }: Props) {
  const tomorrow = useMemo(() => { const date = new Date(); date.setUTCDate(date.getUTCDate() + 1); return toDateInput(date); }, []);
  const after = useMemo(() => { const date = new Date(); date.setUTCDate(date.getUTCDate() + 2); return toDateInput(date); }, []);
  const [checkIn, setCheckIn] = useState(tomorrow);
  const [checkOut, setCheckOut] = useState(after);
  const [guestCount, setGuestCount] = useState('1');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function reserve() {
    setError('');
    setMessage('');
    if (!signedIn) { onSignIn(); return; }
    const guests = Number(guestCount);
    if (!Number.isInteger(guests) || guests < 1 || guests > room.capacity) {
      setError('Choose a guest count within this room’s capacity.');
      return;
    }
    if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
      setError('Check-out must be after check-in.');
      return;
    }
    try {
      await onReserve({ roomId: room._id, checkIn, checkOut, guestCount: guests });
      setMessage('Reservation request sent. You can follow its status in My stays.');
    } catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not send your request.'); }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Pressable onPress={onBack} style={styles.back}><Text style={styles.backText}>←  All rooms</Text></Pressable>
      {room.imageUrl ? <Image source={{ uri: room.imageUrl }} style={styles.image} /> : (
        <View style={styles.imageFallback}><Text style={styles.fallbackText}>STILLHOUSE</Text><Text style={styles.fallbackSub}>{room.roomType.toUpperCase()}</Text></View>
      )}
      <View style={styles.roomHeading}>
        <View><Text style={styles.eyebrow}>ROOM {room.roomNumber}  ·  {room.capacity} GUESTS</Text><Text style={styles.title}>{room.roomType} room</Text></View>
        <Text style={styles.price}>{'$' + room.pricePerNight.toFixed(0)}<Text style={styles.perNight}> / night</Text></Text>
      </View>
      <Text style={styles.description}>{room.description}</Text>
      <Text style={styles.sectionLabel}>THE LITTLE DETAILS</Text>
      <View style={styles.amenities}>
        {(room.amenities?.length ? room.amenities : ['Fresh linens', 'Thoughtful details', 'Flexible check-in']).map((item) => (
          <View key={item} style={styles.amenity}><Text style={styles.amenityDot}>✳</Text><Text style={styles.amenityText}>{item}</Text></View>
        ))}
      </View>
      <View style={styles.booking}>
        <Text style={styles.bookingTitle}>Make it your stay</Text>
        <Text style={styles.bookingCopy}>Choose your dates and send a reservation request.</Text>
        <View style={styles.dateRow}>
          <View style={styles.dateField}><Text style={styles.label}>CHECK IN</Text><TextInput value={checkIn} onChangeText={setCheckIn} style={styles.input} placeholder="YYYY-MM-DD" /></View>
          <View style={styles.dateField}><Text style={styles.label}>CHECK OUT</Text><TextInput value={checkOut} onChangeText={setCheckOut} style={styles.input} placeholder="YYYY-MM-DD" /></View>
        </View>
        <Text style={styles.label}>GUESTS (MAX {room.capacity})</Text>
        <TextInput value={guestCount} onChangeText={setGuestCount} style={styles.input} keyboardType="number-pad" />
        {!!error && <Text style={styles.error}>{error}</Text>}
        {!!message && <Text style={styles.success}>{message}</Text>}
        <Pressable onPress={reserve} disabled={busy} style={styles.button}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{signedIn ? 'Request this room  →' : 'Sign in to request  →'}</Text>}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 34 },
  back: { paddingVertical: 9, marginBottom: 9 },
  backText: { color: colors.green, fontSize: 13, fontWeight: '700' },
  image: { width: '100%', height: 230, borderRadius: 22, backgroundColor: '#DDE6D5' },
  imageFallback: { width: '100%', height: 230, borderRadius: 22, backgroundColor: '#DDE6D5', alignItems: 'center', justifyContent: 'center' },
  fallbackText: { color: colors.green, fontWeight: '800', letterSpacing: 4, fontSize: 22 },
  fallbackSub: { color: colors.muted, letterSpacing: 2, fontSize: 10, marginTop: 7 },
  roomHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 22 },
  eyebrow: { color: colors.green, letterSpacing: 1.1, fontSize: 9, fontWeight: '800' },
  title: { color: colors.ink, fontSize: 26, fontWeight: '700', marginTop: 6 },
  price: { color: colors.green, fontSize: 20, fontWeight: '800' },
  perNight: { color: colors.muted, fontSize: 10, fontWeight: '500' },
  description: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: 16 },
  sectionLabel: { color: colors.ink, fontSize: 10, letterSpacing: 1.3, fontWeight: '800', marginTop: 24 },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  amenity: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.surface, borderRadius: 30, paddingHorizontal: 12, paddingVertical: 9 },
  amenityDot: { color: colors.orange, fontSize: 12 },
  amenityText: { color: colors.ink, fontSize: 11 },
  booking: { backgroundColor: colors.surface, borderRadius: 20, padding: 18, marginTop: 26 },
  bookingTitle: { color: colors.ink, fontSize: 19, fontWeight: '700' },
  bookingCopy: { color: colors.muted, fontSize: 12, marginTop: 5, marginBottom: 16 },
  dateRow: { flexDirection: 'row', gap: 10 },
  dateField: { flex: 1 },
  label: { color: colors.muted, fontWeight: '800', fontSize: 8, letterSpacing: 1, marginTop: 8, marginBottom: 6 },
  input: { borderColor: colors.line, borderWidth: 1, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 12, color: colors.ink, fontSize: 12, backgroundColor: '#FBFBF8' },
  button: { backgroundColor: colors.green, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  error: { color: colors.danger, fontSize: 12, marginTop: 10 },
  success: { color: colors.green, fontSize: 12, lineHeight: 18, marginTop: 10 },
});
