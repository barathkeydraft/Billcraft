import { router } from 'expo-router';

import { BusinessSetupWizard } from '@/src/features/onboarding/BusinessSetupWizard';
import { upsertBusinessProfile } from '@/src/db/repository';
import { createId } from '@/src/lib/utils';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function BusinessSetupScreen() {
  const user = useAuthStore((state) => state.user);
  const loadBusinessProfile = useAppStore((state) => state.loadBusinessProfile);
  const notifyDataChanged = useAppStore((state) => state.notifyDataChanged);

  if (!user) {
    return null;
  }

  return (
    <BusinessSetupWizard
      onSubmit={async (values) => {
        upsertBusinessProfile(user.id, {
          id: createId('biz'),
          ...values,
          tradeName: values.tradeName || null,
          upiId: values.upiId || null,
          logoUri: values.logoUri || null,
          signatureUri: values.signatureUri || null,
        });
        loadBusinessProfile(user.id);
        notifyDataChanged();
        router.replace('/(tabs)');
      }}
    />
  );
}
