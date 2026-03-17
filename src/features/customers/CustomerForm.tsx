import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Controller } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';

import { Button, Card, Screen, SectionHeader, TextField } from '@/src/components/ui';
import { customerSchema } from '@/src/lib/schemas';
import { spacing } from '@/src/theme/tokens';

export type CustomerFormValues = z.infer<typeof customerSchema>;

type CustomerFormProps = {
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  defaultValues?: Partial<CustomerFormValues>;
  onSubmit: (values: CustomerFormValues) => Promise<void> | void;
};

export function CustomerForm({
  title = 'Customer details',
  subtitle = 'Save a customer once and reuse them in future invoices.',
  submitLabel = 'Save customer',
  defaultValues,
  onSubmit,
}: CustomerFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema) as never,
    defaultValues: {
      name: defaultValues?.name || '',
      phone: defaultValues?.phone || '',
      email: defaultValues?.email || '',
      billingAddress: defaultValues?.billingAddress || '',
      state: defaultValues?.state || '',
      gstin: defaultValues?.gstin || '',
    },
  });

  return (
    <Screen>
      <SectionHeader title={title} subtitle={subtitle} />
      <Card>
        <View style={{ gap: spacing.md }}>
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <TextField
                label="Customer name"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.name?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <TextField
                label="Phone"
                value={field.value}
                onChangeText={field.onChange}
                keyboardType="phone-pad"
                error={errors.phone?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextField
                label="Email"
                value={field.value || ''}
                onChangeText={field.onChange}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="billingAddress"
            render={({ field }) => (
              <TextField
                label="Billing address"
                value={field.value}
                onChangeText={field.onChange}
                multiline
                error={errors.billingAddress?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="state"
            render={({ field }) => (
              <TextField
                label="State"
                value={field.value}
                onChangeText={field.onChange}
                error={errors.state?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="gstin"
            render={({ field }) => (
              <TextField
                label="GSTIN (optional)"
                value={field.value || ''}
                onChangeText={field.onChange}
                autoCapitalize="characters"
                error={errors.gstin?.message}
              />
            )}
          />
          <Button
            label={submitLabel}
            onPress={handleSubmit(async (values: CustomerFormValues) => onSubmit(values))}
            loading={isSubmitting}
          />
        </View>
      </Card>
    </Screen>
  );
}
