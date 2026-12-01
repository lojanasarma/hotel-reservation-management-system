import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Reservation, User } from '../types';
import { colors, shadow } from '../ui/theme';

interface Props {
  reservations: Reservation[];
  loading: boolean;
  error: string;
  user: User | null;
  onSignIn(): void;
  onCancel(id: string): Promise<void>;
  onRefresh(): void;
}

const statusColors: Record<Reservation['status'], { bg: string; fg: string }> = {
  pending: { bg: '#F7EED8', fg: '#8D6827' },
  approved: { bg: '#E3EEE5', fg: colors.green },
  rejected: { bg: '#F8E6E3', fg: colors.danger },
  cancelled: { bg: '#ECEDE9', fg: colors.muted },
};

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function ReservationsScreen({ reservations, loading, error, user, onSignIn, onCancel, onRefresh }: Props) {
  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.glyph}>⌂</Text><Text style={styles.title}>Your stays, all in one place.</Text>
        <Text style={styles.copy}>Sign in to see reservation requests and stay details.</Text>
        <Pressable style={styles.button} onPress={onSignIn}><Text style={styles.buttonText}>Sign in  →</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>YOUR STILLHOUSE STORY</Text>
      <View style={styles.header}><Text style={styles.title}>My stays</Text><Pressable onPress={onRefresh}><Text style={styles.refresh}>↻  Refresh</Text></Pressable></View>
      <Text style={styles.copy}>Reservations, requests, and the little details for your next visit.</Text>
      {loading && <ActivityIndicator color={colors.green} style={{ marginTop: 24 }} />}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!loading && !error && reservations.length === 0 && (
        <View style={styles.empty}><Text style={styles.glyph}>⌂</Text><Text style={styles.emptyTitle}>Your next stay is waiting.</Text><Text style={styles.copy}>When you request a room, it will show up here.</Text></View>
      )}
      {reservations.map((item) => {
        const status = statusColors[item.status];
        return (
          <View key={item._id} style={styles.card}>
            <View style={styles.cardTop}><View><Text style={styles.room}>Room {item.room?.roomNumber || '—'}</Text><Text style={styles.roomType}>{item.room?.roomType || 'Stillhouse room'}</Text></View><View style={[styles.pill, { backgroundColor: status.bg }]}><Text style={[styles.pillText, { color: status.fg }]}>{item.status}</Text></View></View>
            <View style={styles.dates}><View><Text style={styles.label}>CHECK IN</Text><Text style={styles.date}>{dateLabel(item.checkIn)}</Text></View><Text style={styles.dateArrow}>→</Text><View><Text style={styles.label}>CHECK OUT</Text><Text style={styles.date}>{dateLabel(item.checkOut)}</Text></View></View>
            <View style={styles.bottom}><Text style={styles.total}>{'$' + item.totalPrice.toFixed(0)} <Text style={styles.totalHint}>total</Text></Text>
              {['pending', 'approved'].includes(item.status) && new Date(item.checkIn) > new Date() ? (
                <Pressable onPress={() => onCancel(item._id).catch(() => undefined)}><Text style={styles.cancel}>Cancel request</Text></Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 21, paddingBottom: 35 },
  center: { flex: 1, padding: 30, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  eyebrow: { color: colors.green, fontSize: 9, letterSpacing: 1.4, fontWeight: '800', marginTop: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 7 },
  title: { color: colors.ink, fontSize: 30, fontWeight: '700', letterSpacing: -0.6 },
  refresh: { color: colors.green, fontSize: 11, fontWeight: '700' },
  copy: { color: colors.muted, lineHeight: 19, fontSize: 12, marginTop: 7 },
  glyph: { color: colors.green, fontSize: 38, marginBottom: 12 },
  button: { backgroundColor: colors.green, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12, marginTop: 21 },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  error: { color: colors.danger, fontSize: 12, marginTop: 20 },
  empty: { backgroundColor: '#ECEDE4', borderRadius: 18, padding: 26, alignItems: 'center', marginTop: 25 },
  emptyTitle: { color: colors.ink, fontWeight: '700', fontSize: 16 },
  card: { backgroundColor: colors.surface, borderRadius: 18, padding: 17, marginTop: 15, ...shadow },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  room: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  roomType: { color: colors.muted, fontSize: 11, marginTop: 4 },
  pill: { borderRadius: 20, paddingVertical: 6, paddingHorizontal: 10 },
  pillText: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  dates: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F6F6F0', borderRadius: 12, padding: 12, marginTop: 15 },
  label: { color: colors.muted, fontWeight: '800', fontSize: 8, letterSpacing: 1 },
  date: { color: colors.ink, fontWeight: '700', fontSize: 11, marginTop: 6 },
  dateArrow: { color: colors.green, fontSize: 15 },
  bottom: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 14, paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  total: { color: colors.green, fontSize: 17, fontWeight: '800' },
  totalHint: { color: colors.muted, fontSize: 10, fontWeight: '500' },
  cancel: { color: colors.danger, fontSize: 10, fontWeight: '700' },
});
