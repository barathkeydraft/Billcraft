import { Redirect } from 'expo-router';

import { useAppStore } from '@/src/store/app-store';

export default function Index() {
  const businessProfile = useAppStore((state) => state.businessProfile);

  if (!businessProfile) {
    return <Redirect href="/(onboarding)/business-setup" />;
  }

  return <Redirect href="/(tabs)" />;
}
