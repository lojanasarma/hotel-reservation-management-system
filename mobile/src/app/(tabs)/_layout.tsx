import React from 'react';
import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';
import { useSession } from '../../context/SessionContext';
import { colors } from '../../ui/theme';

function TabGlyph({ children, color }: { children: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 17, lineHeight: 20, fontWeight: '700' }}>{children}</Text>;
}

export default function TabLayout() {
  const { user } = useSession();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 9, fontWeight: '700', marginBottom: 3 },
        tabBarStyle: { backgroundColor: '#FFFEFA', borderTopColor: colors.line, height: 59, paddingTop: 7 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Explore', tabBarIcon: ({ color }) => <TabGlyph color={color}>⌂</TabGlyph> }} />
      <Tabs.Screen name="reservations" options={{ title: 'My stays', href: user?.role === 'admin' ? null : undefined, tabBarIcon: ({ color }) => <TabGlyph color={color}>▤</TabGlyph> }} />
      <Tabs.Screen name="admin" options={{
        title: 'Front desk',
        href: user?.role === 'admin' ? undefined : null,
        tabBarIcon: ({ color }) => <TabGlyph color={color}>▦</TabGlyph>,
      }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: ({ color }) => <TabGlyph color={color}>◉</TabGlyph> }} />
    </Tabs>
  );
}
