import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { Reservation, Room } from '../types';
import { colors, shadow } from '../ui/theme';

export interface RoomForm {
  roomNumber: string;
  roomType: Room['roomType'];
  pricePerNight: string;
  capacity: string;
  description: string;
  amenities: string;
  imageUrl: string;
  image?: ImagePicker.ImagePickerAsset;
}

interface Props {
  rooms: Room[];
  reservations: Reservation[];
  loading: boolean;
  error: string;
  onRefresh(): void;
  onSaveRoom(values: RoomForm, id?: string): Promise<void>;
  onDeactivateRoom(id: string): Promise<void>;
  onDecide(id: string, status: 'approved' | 'rejected'): Promise<void>;
}

const emptyForm: RoomForm = { roomNumber: '', roomType: 'Double', pricePerNight: '', capacity: '2', description: '', amenities: '', imageUrl: '' };
const types: Room['roomType'][] = ['Single', 'Double', 'Twin', 'Family', 'Suite'];

export function AdminScreen({ rooms, reservations, loading, error: loadError, onRefresh, onSaveRoom, onDeactivateRoom, onDecide }: Props) {
  const [form, setForm] = useState<RoomForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function change<K extends keyof RoomForm>(key: K, value: RoomForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function editRoom(room: Room) {
    setEditingId(room._id);
    setForm({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerNight: String(room.pricePerNight),
      capacity: String(room.capacity),
      description: room.description,
      amenities: room.amenities.join(', '),
      imageUrl: room.imageUrl,
    });
    setError('');
  }

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Allow photo access to choose a room image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.82 });
    if (!result.canceled) {
      change('image', result.assets[0]);
      change('imageUrl', '');
    }
  }

  async function save() {
    setError('');
    const price = Number(form.pricePerNight);
    const capacity = Number(form.capacity);
    if (!form.roomNumber.trim() || !form.description.trim() || !Number.isFinite(price) || price < 0 || !Number.isInteger(capacity) || capacity < 1) {
      setError('Add a room number, description, valid nightly price, and guest capacity.');
      return;
    }
    setSaving(true);
    try {
      await onSaveRoom(form, editingId);
      setForm(emptyForm);
      setEditingId(undefined);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Room could not be saved.');
    } finally { setSaving(false); }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>STILLHOUSE OPERATIONS</Text>
      <View style={styles.heading}><Text style={styles.title}>Front desk</Text><Pressable onPress={onRefresh}><Text style={styles.refresh}>↻ Refresh</Text></Pressable></View>
      <Text style={styles.copy}>Manage rooms and keep every reservation moving.</Text>
      {!!loadError && <Text style={styles.error}>{loadError}</Text>}

      <View style={styles.summaryRow}>
        <View style={styles.summary}><Text style={styles.summaryNumber}>{rooms.length}</Text><Text style={styles.summaryLabel}>ACTIVE ROOMS</Text></View>
        <View style={styles.summary}><Text style={styles.summaryNumber}>{reservations.filter((item) => item.status === 'pending').length}</Text><Text style={styles.summaryLabel}>TO REVIEW</Text></View>
      </View>

      <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>{editingId ? 'Edit a room' : 'Add a room'}</Text>{editingId ? <Pressable onPress={() => { setEditingId(undefined); setForm(emptyForm); }}><Text style={styles.cancelEdit}>Cancel edit</Text></Pressable> : null}</View>
      <View style={styles.formCard}>
        <Text style={styles.label}>ROOM NUMBER</Text>
        <TextInput value={form.roomNumber} onChangeText={(value) => change('roomNumber', value)} placeholder="e.g. 204" style={styles.input} />
        <Text style={styles.label}>ROOM TYPE</Text>
        <View style={styles.types}>{types.map((type) => <Pressable key={type} onPress={() => change('roomType', type)} style={[styles.typeChip, form.roomType === type && styles.typeChipActive]}><Text style={[styles.typeText, form.roomType === type && styles.typeTextActive]}>{type}</Text></Pressable>)}</View>
        <View style={styles.twoFields}>
          <View style={styles.flex}><Text style={styles.label}>PRICE PER NIGHT ($)</Text><TextInput value={form.pricePerNight} onChangeText={(value) => change('pricePerNight', value)} placeholder="120" keyboardType="decimal-pad" style={styles.input} /></View>
          <View style={styles.flex}><Text style={styles.label}>GUEST CAPACITY</Text><TextInput value={form.capacity} onChangeText={(value) => change('capacity', value)} placeholder="2" keyboardType="number-pad" style={styles.input} /></View>
        </View>
        <Text style={styles.label}>DESCRIPTION</Text>
        <TextInput value={form.description} onChangeText={(value) => change('description', value)} placeholder="Describe what makes this room special" multiline style={[styles.input, styles.multiline]} />
        <Text style={styles.label}>AMENITIES (COMMA SEPARATED)</Text>
        <TextInput value={form.amenities} onChangeText={(value) => change('amenities', value)} placeholder="Wi-Fi, balcony, breakfast" style={styles.input} />
        <Text style={styles.label}>ROOM PHOTO</Text>
        <View style={styles.imageActions}>
          <Pressable onPress={pickImage} style={styles.photoButton}><Text style={styles.photoButtonText}>{form.image ? '✓ Photo selected' : '＋ Choose photo'}</Text></Pressable>
          {form.image || form.imageUrl ? <Image source={{ uri: form.image?.uri || form.imageUrl }} style={styles.preview} /> : null}
        </View>
        <TextInput value={form.imageUrl} onChangeText={(value) => { change('imageUrl', value); change('image', undefined); }} placeholder="Or paste an image URL" autoCapitalize="none" style={styles.input} />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable onPress={save} disabled={saving} style={styles.primaryButton}>{saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{editingId ? 'Save changes' : 'Create room'}  →</Text>}</Pressable>
      </View>

      <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Rooms</Text><Text style={styles.count}>{rooms.length} active</Text></View>
      {rooms.map((room) => (
        <View key={room._id} style={styles.roomRow}>
          <View style={styles.roomInfo}><Text style={styles.roomName}>Room {room.roomNumber} · {room.roomType}</Text><Text style={styles.roomSub}>{'$' + room.pricePerNight.toFixed(0)} / night · sleeps {room.capacity}</Text></View>
          <View style={styles.actions}><Pressable onPress={() => editRoom(room)}><Text style={styles.edit}>Edit</Text></Pressable><Pressable onPress={() => Alert.alert('Deactivate room?', 'Guests will no longer see it. Existing upcoming reservations must be cleared first.', [{ text: 'Keep room', style: 'cancel' }, { text: 'Deactivate', style: 'destructive', onPress: () => onDeactivateRoom(room._id).catch((issue) => setError(issue.message)) }])}><Text style={styles.deactivate}>×</Text></Pressable></View>
        </View>
      ))}

      <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Reservation requests</Text></View>
      {loading && <ActivityIndicator color={colors.green} />}
      {!loading && reservations.length === 0 && <Text style={styles.empty}>No reservations yet.</Text>}
      {reservations.map((reservation) => (
        <View key={reservation._id} style={styles.reservationCard}>
          <View style={styles.reservationTop}><View><Text style={styles.roomName}>Room {reservation.room?.roomNumber} · {reservation.room?.roomType}</Text><Text style={styles.roomSub}>{reservation.guest?.name || 'Guest'} · {reservation.guest?.email}</Text></View><Text style={styles.status}>{reservation.status.toUpperCase()}</Text></View>
          <Text style={styles.stayDates}>{new Date(reservation.checkIn).toLocaleDateString()}  →  {new Date(reservation.checkOut).toLocaleDateString()}  ·  {reservation.guestCount} guests  ·  {'$' + reservation.totalPrice.toFixed(0)}</Text>
          {reservation.status === 'pending' ? <View style={styles.decisionRow}><Pressable onPress={() => onDecide(reservation._id, 'approved').catch((issue) => setError(issue.message))} style={styles.approve}><Text style={styles.approveText}>Approve</Text></Pressable><Pressable onPress={() => onDecide(reservation._id, 'rejected').catch((issue) => setError(issue.message))} style={styles.reject}><Text style={styles.rejectText}>Decline</Text></Pressable></View> : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  eyebrow: { color: colors.green, fontSize: 9, letterSpacing: 1.4, fontWeight: '800', marginTop: 14 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '700', letterSpacing: -0.6 },
  refresh: { color: colors.green, fontSize: 11, fontWeight: '700' },
  copy: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 6 },
  summaryRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  summary: { flex: 1, backgroundColor: colors.green, borderRadius: 15, padding: 15 },
  summaryNumber: { color: colors.lime, fontWeight: '800', fontSize: 23 },
  summaryLabel: { color: '#E1E8E0', fontSize: 8, letterSpacing: 1.2, marginTop: 5, fontWeight: '700' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 10 },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  cancelEdit: { color: colors.danger, fontSize: 11, fontWeight: '700' },
  count: { color: colors.muted, fontSize: 10 },
  formCard: { backgroundColor: colors.surface, borderRadius: 18, padding: 16, ...shadow },
  label: { color: colors.muted, fontWeight: '800', fontSize: 8, letterSpacing: 1, marginTop: 11, marginBottom: 6 },
  input: { borderColor: colors.line, borderWidth: 1, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 11, fontSize: 12, color: colors.ink, backgroundColor: '#FBFBF8' },
  multiline: { minHeight: 75, textAlignVertical: 'top' },
  twoFields: { flexDirection: 'row', gap: 9 },
  flex: { flex: 1 },
  types: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  typeChip: { borderColor: colors.line, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 20 },
  typeChipActive: { backgroundColor: colors.green, borderColor: colors.green },
  typeText: { color: colors.muted, fontSize: 9, fontWeight: '700' },
  typeTextActive: { color: '#fff' },
  imageActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  photoButton: { paddingHorizontal: 13, paddingVertical: 10, backgroundColor: colors.paleGreen, borderRadius: 10 },
  photoButtonText: { color: colors.green, fontWeight: '800', fontSize: 10 },
  preview: { width: 46, height: 46, borderRadius: 9 },
  primaryButton: { backgroundColor: colors.green, borderRadius: 11, alignItems: 'center', padding: 14, marginTop: 13 },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  error: { color: colors.danger, fontSize: 11, marginTop: 9, lineHeight: 16 },
  roomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface, padding: 13, borderRadius: 13, marginBottom: 8 },
  roomInfo: { flex: 1 },
  roomName: { color: colors.ink, fontWeight: '700', fontSize: 12 },
  roomSub: { color: colors.muted, fontSize: 10, marginTop: 5 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 8 },
  edit: { color: colors.green, fontWeight: '800', fontSize: 10 },
  deactivate: { color: colors.danger, fontWeight: '800', fontSize: 18 },
  reservationCard: { backgroundColor: colors.surface, padding: 14, borderRadius: 15, marginBottom: 9 },
  reservationTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  status: { color: colors.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
  stayDates: { color: colors.muted, fontSize: 10, marginTop: 11 },
  decisionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  approve: { flex: 1, backgroundColor: colors.green, padding: 10, borderRadius: 9, alignItems: 'center' },
  approveText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  reject: { flex: 1, backgroundColor: '#F8E6E3', padding: 10, borderRadius: 9, alignItems: 'center' },
  rejectText: { color: colors.danger, fontSize: 10, fontWeight: '800' },
  empty: { color: colors.muted, fontSize: 12, backgroundColor: colors.surface, padding: 15, borderRadius: 12 },
});
