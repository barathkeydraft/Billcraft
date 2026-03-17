import { router } from 'expo-router';

import { BusinessSetupWizard } from '@/src/features/onboarding/BusinessSetupWizard';
import { upsertBusinessProfile } from '@/src/db/repository';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function EditBusinessProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const businessProfile = useAppStore((state) => state.businessProfile);
  const loadBusinessProfile = useAppStore((state) => state.loadBusinessProfile);
  const notifyDataChanged = useAppStore((state) => state.notifyDataChanged);

  if (!user || !businessProfile) {
    return null;
  }

  return (
    <BusinessSetupWizard
      defaultValues={{
        ...businessProfile,
        tradeName: businessProfile.tradeName || '',
        upiId: businessProfile.upiId || '',
        logoUri: businessProfile.logoUri || '',
        signatureUri: businessProfile.signatureUri || '',
      }}
      onSubmit={async (values) => {
        upsertBusinessProfile(user.id, {
          id: businessProfile.id,
          ...values,
          tradeName: values.tradeName || null,
          upiId: values.upiId || null,
          logoUri: values.logoUri || null,
          signatureUri: values.signatureUri || null,
        });
        loadBusinessProfile(user.id);
        notifyDataChanged();
        router.back();
      }}
    />
  );
}
