import { Redirect, Stack } from 'expo-router';

import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function AuthLayout() {
  const user = useAuthStore((state) => state.user);
  const businessProfile = useAppStore((state) => state.businessProfile);

  if (user && businessProfile) {
    return <Redirect href="/(tabs)" />;
  }

  if (user && !businessProfile) {
    return <Redirect href="/(onboarding)/business-setup" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
