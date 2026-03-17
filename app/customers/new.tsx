import { router } from 'expo-router';
import { Alert } from 'react-native';

import { CustomerForm } from '@/src/features/customers/CustomerForm';
import { upsertCustomer } from '@/src/db/repository';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function NewCustomerScreen() {
  const user = useAuthStore((state) => state.user);
  const notifyDataChanged = useAppStore((state) => state.notifyDataChanged);

  if (!user) {
    return null;
  }

  return (
    <CustomerForm
      onSubmit={async (values) => {
        try {
          const customer = upsertCustomer(user.id, {
            ...values,
            email: values.email || null,
            gstin: values.gstin || null,
          });
          notifyDataChanged();
          router.replace(`/customers/${customer.id}`);
        } catch (error) {
          Alert.alert('Customer could not be saved', error instanceof Error ? error.message : 'Please try again.');
        }
      }}
    />
  );
}
