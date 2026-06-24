import { Tabs } from 'expo-router';
import React from 'react';

import { BottomNavigation } from '@/components/BottomNavigation';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favorit',
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Keranjang',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
        }}
      />

    </Tabs>
  );
}
