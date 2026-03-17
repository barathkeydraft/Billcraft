import { Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button, Card, MotionBlock, Screen, SectionHeader } from '@/src/components/ui';
import { colors, spacing } from '@/src/theme/tokens';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function SettingsScreen() {
  const user = useAuthStore((state) => state.user);
  const businessProfile = useAppStore((state) => state.businessProfile);

  if (!user || !businessProfile) {
    return null;
  }

  return (
    <Screen>
      <MotionBlock variant="screen">
        <SectionHeader
          eyebrow="Settings"
          title="Business profile and local mode"
          subtitle="This area is intentionally quieter than the cash workflow. It exists to maintain defaults, branding, and billing identity."
        />
      </MotionBlock>
      <MotionBlock index={1}>
        <Card>
          <View style={{ gap: spacing.xs }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
              {businessProfile.tradeName || businessProfile.legalName}
            </Text>
            <Text style={{ color: colors.inkMuted }}>
              Mode: {user.mode === 'local' ? 'Local device-only workspace' : user.email}
            </Text>
            <Text style={{ color: colors.inkMuted }}>GSTIN: {businessProfile.gstin}</Text>
            <Text style={{ color: colors.inkMuted }}>Invoice prefix: {businessProfile.invoicePrefix}</Text>
          </View>
        </Card>
      </MotionBlock>
      <MotionBlock index={2}>
        <Button label="Edit business profile" variant="ghost" onPress={() => router.push('/settings/business-profile')} />
      </MotionBlock>
      <MotionBlock index={3}>
        <Card dark>
          <Text style={{ color: colors.inkInverse, fontWeight: '900' }}>Local-first by design</Text>
          <Text style={{ color: '#cbc7d2' }}>
            Auth is deferred for now, so you can focus on invoice speed, GST clarity, PDF sharing, and manual payment tracking without account setup friction.
          </Text>
        </Card>
      </MotionBlock>
      <MotionBlock index={4}>
        <View style={{ gap: spacing.xs }}>
          <Text style={{ color: colors.inkMuted, fontSize: 13 }}>
            Future auth can layer onto this app later without changing the visual structure of the billing workflow.
          </Text>
        </View>
      </MotionBlock>
    </Screen>
  );
}
