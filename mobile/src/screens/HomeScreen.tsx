import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Room, User } from '../types';
import { colors } from '../ui/theme';
import { RoomCard } from '../components/RoomCard';

interface Props {
  rooms: Room[];
  loading: boolean;
  error: string;
  user: User | null;
  onSearch(query: string, type?: string): void;
  onRoom(room: Room): void;
  onAuth(): void;
  onReservations(): void;
}

const types = ['All stays', 'Single', 'Double', 'Twin', 'Family', 'Suite'];

export function HomeScreen({ rooms, loading, error, user, onSearch, onRoom, onAuth, onReservations }: Props) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All stays');

  function search(nextType = type) {
    setType(nextType);
    onSearch(query.trim(), nextType === 'All stays' ? undefined : nextType);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.topbar}>
        <View><Text style={styles.brand}>STILLHOUSE</Text><Text style={styles.brandSub}>ROOMS, WITH ROOM TO BREATHE</Text></View>
        <Pressable style={styles.account} onPress={user ? onReservations : onAuth}>
          <Text style={styles.accountIcon}>{user ? user.name.slice(0, 1).toUpperCase() : '↗'}</Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={styles.kicker}>A PLACE TO SETTLE IN</Text>
        <Text style={styles.headline}>Stay a little{'\n'}closer to <Text style={styles.headlineAccent}>yourself.</Text></Text>
        <Text style={styles.heroCopy}>Thoughtful rooms for slower mornings, longer weekends, and everything in between.</Text>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => search()}
            placeholder="Search room type or number"
            placeholderTextColor="#77827A"
            style={styles.searchInput}
            returnKeyType="search"
          />
          <Pressable style={styles.searchButton} onPress={() => search()}><Text style={styles.searchButtonText}>Find</Text></Pressable>
        </View>
        <View style={styles.heroFoot}><Text style={styles.heroFootText}>01 — 05 ROOMS, CURATED FOR YOUR STAY</Text><Text style={styles.heroArrow}>↓</Text></View>
      </View>

      <View style={styles.sectionHead}>
        <View><Text style={styles.kicker}>YOUR ROOM, YOUR RHYTHM</Text><Text style={styles.sectionTitle}>Find your kind of stay</Text></View>
        <Text style={styles.count}>{rooms.length.toString().padStart(2, '0')} ROOMS</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {types.map((item) => (
          <Pressable key={item} onPress={() => search(item)} style={[styles.filter, type === item && styles.filterActive]}>
            <Text style={[styles.filterText, type === item && styles.filterTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? <View style={styles.state}><ActivityIndicator color={colors.green} /><Text style={styles.stateText}>Finding your stay…</Text></View> : null}
      {!!error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}
      {!loading && !error && rooms.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyGlyph}>⌂</Text>
          <Text style={styles.emptyTitle}>No rooms found just yet</Text>
          <Text style={styles.emptyCopy}>Try another search, or come back when new rooms are available.</Text>
        </View>
      ) : null}
      {rooms.map((room) => <RoomCard key={room._id} room={room} onPress={() => onRoom(room)} />)}

      <View style={styles.promise}>
        <Text style={styles.promiseKicker}>THE STILLHOUSE WAY</Text>
        <Text style={styles.promiseTitle}>Arrive. Exhale.{'\n'}We’ve got the rest.</Text>
        <Text style={styles.promiseCopy}>A considered space, a warm welcome, and a stay that moves at your pace.</Text>
      </View>
      <Text style={styles.footer}>STILLHOUSE  ·  A PORTFOLIO HOTEL EXPERIENCE</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingBottom: 35 },
  topbar: { paddingTop: 14, paddingBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { color: colors.green, letterSpacing: 4, fontWeight: '900', fontSize: 17 },
  brandSub: { color: colors.muted, fontSize: 8, letterSpacing: 1.1, marginTop: 4 },
  account: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.paleGreen, alignItems: 'center', justifyContent: 'center' },
  accountIcon: { color: colors.green, fontSize: 16, fontWeight: '800' },
  hero: { backgroundColor: colors.green, borderRadius: 26, padding: 23, marginTop: 4, overflow: 'hidden' },
  kicker: { color: colors.green, fontSize: 9, letterSpacing: 1.8, fontWeight: '800' },
  headline: { color: '#F8F7F1', fontSize: 37, lineHeight: 42, letterSpacing: -1.5, fontWeight: '700', marginTop: 17 },
  headlineAccent: { color: colors.lime, fontStyle: 'italic' },
  heroCopy: { color: '#D7E1D9', fontSize: 13, lineHeight: 20, marginTop: 12, maxWidth: 290 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 13, paddingLeft: 12, marginTop: 22, height: 50 },
  searchIcon: { fontSize: 25, color: colors.green, marginRight: 7 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 12 },
  searchButton: { backgroundColor: colors.lime, margin: 5, paddingHorizontal: 17, height: 40, borderRadius: 10, justifyContent: 'center' },
  searchButtonText: { color: colors.greenDark, fontWeight: '800', fontSize: 12 },
  heroFoot: { marginTop: 20, borderTopColor: '#45685D', borderTopWidth: 1, paddingTop: 13, flexDirection: 'row', justifyContent: 'space-between' },
  heroFootText: { color: '#CCD9D0', fontSize: 8, letterSpacing: 1.1, alignSelf: 'center' },
  heroArrow: { color: colors.lime, fontSize: 16 },
  sectionHead: { marginTop: 30, marginBottom: 13, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionTitle: { color: colors.ink, fontSize: 21, fontWeight: '700', marginTop: 7, letterSpacing: -0.5 },
  count: { color: colors.muted, fontSize: 8, letterSpacing: 1.2, marginBottom: 3 },
  filters: { paddingBottom: 15, gap: 7 },
  filter: { borderWidth: 1, borderColor: colors.line, borderRadius: 25, paddingVertical: 9, paddingHorizontal: 13, backgroundColor: 'transparent' },
  filterActive: { backgroundColor: colors.green, borderColor: colors.green },
  filterText: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  state: { alignItems: 'center', padding: 40, gap: 12 },
  stateText: { color: colors.muted, fontSize: 12 },
  errorBox: { padding: 14, backgroundColor: '#F9E8E4', borderRadius: 12, marginBottom: 12 },
  errorText: { color: colors.danger, fontSize: 12 },
  empty: { alignItems: 'center', paddingHorizontal: 28, paddingVertical: 35, backgroundColor: '#ECEDE4', borderRadius: 18 },
  emptyGlyph: { color: colors.green, fontSize: 30 },
  emptyTitle: { color: colors.ink, fontSize: 16, fontWeight: '700', marginTop: 10 },
  emptyCopy: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  promise: { backgroundColor: '#E7EBDF', padding: 22, borderRadius: 20, marginTop: 10 },
  promiseKicker: { color: colors.green, letterSpacing: 1.4, fontWeight: '800', fontSize: 9 },
  promiseTitle: { color: colors.ink, fontSize: 25, lineHeight: 29, fontWeight: '700', marginTop: 13, letterSpacing: -0.6 },
  promiseCopy: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 10, maxWidth: 270 },
  footer: { color: colors.muted, fontSize: 8, textAlign: 'center', letterSpacing: 1.2, marginTop: 23 },
});
