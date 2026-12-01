import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Room } from '../types';
import { colors, shadow } from '../ui/theme';

function RoomVisual({ room }: { room: Room }) {
  const [failed, setFailed] = useState(false);
  if (!room.imageUrl || failed) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackMark}>STILLHOUSE</Text>
        <Text style={styles.fallbackType}>{room.roomType.toUpperCase()}</Text>
      </View>
    );
  }
  return <Image source={{ uri: room.imageUrl }} style={styles.photo} onError={() => setFailed(true)} />;
}

export function RoomCard({ room, onPress }: { room: Room; onPress(): void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.visualWrap}>
        <RoomVisual room={room} />
        <View style={styles.badge}><Text style={styles.badgeText}>ROOM {room.roomNumber}</Text></View>
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <View style={styles.titleGroup}>
            <Text style={styles.type}>{room.roomType} room</Text>
            <Text style={styles.capacity}>Up to {room.capacity} guests</Text>
          </View>
          <View style={styles.priceGroup}>
            <Text style={styles.price}>{'$' + room.pricePerNight.toFixed(0)}</Text>
            <Text style={styles.night}>/ night</Text>
          </View>
        </View>
        <Text style={styles.description} numberOfLines={2}>{room.description}</Text>
        <View style={styles.footer}><Text style={styles.detail}>View room details</Text><Text style={styles.arrow}>↗</Text></View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 22, overflow: 'hidden', marginBottom: 18, ...shadow },
  pressed: { opacity: 0.94, transform: [{ scale: 0.995 }] },
  visualWrap: { height: 188, backgroundColor: '#DDE3D7' },
  photo: { width: '100%', height: '100%' },
  fallback: { flex: 1, backgroundColor: '#DDE6D5', alignItems: 'center', justifyContent: 'center' },
  fallbackMark: { color: colors.green, letterSpacing: 4, fontSize: 19, fontWeight: '800' },
  fallbackType: { color: colors.muted, letterSpacing: 2, fontSize: 10, marginTop: 7 },
  badge: { position: 'absolute', bottom: 13, left: 13, backgroundColor: colors.surface, borderRadius: 30, paddingVertical: 7, paddingHorizontal: 11 },
  badgeText: { color: colors.ink, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  content: { padding: 17 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleGroup: { flex: 1 },
  type: { color: colors.ink, fontWeight: '700', fontSize: 18 },
  capacity: { color: colors.muted, fontSize: 12, marginTop: 4 },
  priceGroup: { alignItems: 'flex-end', flexDirection: 'row' },
  price: { color: colors.green, fontSize: 20, fontWeight: '800' },
  night: { color: colors.muted, fontSize: 11, marginBottom: 3, marginLeft: 3 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 12 },
  footer: { borderTopColor: colors.line, borderTopWidth: 1, marginTop: 15, paddingTop: 13, flexDirection: 'row', justifyContent: 'space-between' },
  detail: { color: colors.green, fontSize: 12, fontWeight: '700' },
  arrow: { color: colors.green, fontSize: 15, fontWeight: '700', marginTop: -3 },
});
