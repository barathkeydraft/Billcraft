import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { LoadingState } from '@/src/components/ui';
import { initializeDatabase } from '@/src/db/client';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const initialized = useAuthStore((state) => state.initialized);
  const initializeAuth = useAuthStore((state) => state.initialize);
  const user = useAuthStore((state) => state.user);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const loadBusinessProfile = useAppStore((state) => state.loadBusinessProfile);
  const clearUserData = useAppStore((state) => state.clearUserData);

  useEffect(() => {
    initializeDatabase();
    initializeAuth().finally(() => {
      SplashScreen.hideAsync();
    });
  }, [initializeAuth]);

  useEffect(() => {
    if (!initialized) {
      return;
    }
    if (user?.id) {
      loadBusinessProfile(user.id);
      return;
    }
    clearUserData();
  }, [initialized, user?.id, loadBusinessProfile, clearUserData, dataVersion]);

  if (!initialized) {
    return <LoadingState label="Preparing your invoice workspace…" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="invoices/new" options={{ presentation: 'card', headerShown: true, title: 'New Invoice' }} />
      <Stack.Screen name="invoices/[id]" options={{ presentation: 'card', headerShown: true, title: 'Invoice' }} />
      <Stack.Screen name="customers/new" options={{ presentation: 'card', headerShown: true, title: 'New Customer' }} />
      <Stack.Screen name="customers/[id]" options={{ presentation: 'card', headerShown: true, title: 'Customer' }} />
      <Stack.Screen name="settings/business-profile" options={{ presentation: 'card', headerShown: true, title: 'Business Profile' }} />
    </Stack>
  );
}
