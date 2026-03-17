import { router } from 'expo-router';

import { Button, EmptyState, Screen } from '@/src/components/ui';

export default function NotFoundScreen() {
  return (
    <Screen scroll={false} contentContainerStyle={{ justifyContent: 'center' }}>
      <EmptyState
        title="That screen wandered off"
        description="The page you asked for does not exist in this build yet."
      />
      <Button label="Go home" onPress={() => router.replace('/')} />
    </Screen>
  );
}
