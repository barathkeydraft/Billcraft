import { Redirect, Stack } from 'expo-router';

import { useAppStore } from '@/src/store/app-store';

export default function OnboardingLayout() {
  const businessProfile = useAppStore((state) => state.businessProfile);

  if (businessProfile) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="business-setup" />
    </Stack>
  );
}
