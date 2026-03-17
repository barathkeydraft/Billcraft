import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';

import { Button, Card, TextField } from '@/src/components/ui';
import { PAYMENT_MODES } from '@/src/lib/constants';
import { paymentSchema } from '@/src/lib/schemas';
import { spacing } from '@/src/theme/tokens';

export type PaymentFormValues = z.infer<typeof paymentSchema>;

type PaymentFormProps = {
  defaultDate?: string;
  onSubmit: (values: PaymentFormValues) => Promise<void> | void;
};

export function PaymentForm({ defaultDate, onSubmit }: PaymentFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema) as never,
    defaultValues: {
      date: defaultDate || new Date().toISOString().slice(0, 10),
      amount: 0,
      mode: PAYMENT_MODES[0],
      referenceNote: '',
    },
  });

  return (
    <Card>
      <View style={{ gap: spacing.md }}>
        <Controller
          control={control}
          name="date"
          render={({ field }) => (
            <TextField
              label="Payment date"
              value={field.value}
              onChangeText={field.onChange}
              placeholder="YYYY-MM-DD"
              error={errors.date?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <TextField
              label="Amount"
              value={String(field.value)}
              onChangeText={field.onChange}
              keyboardType="numeric"
              error={errors.amount?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="mode"
          render={({ field }) => (
            <TextField
              label="Mode"
              value={field.value}
              onChangeText={field.onChange}
              placeholder="Bank transfer / UPI / Cash"
              error={errors.mode?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="referenceNote"
          render={({ field }) => (
            <TextField
              label="Reference note"
              value={field.value || ''}
              onChangeText={field.onChange}
              multiline
              error={errors.referenceNote?.message}
            />
          )}
        />
        <Button
          label="Add payment"
          onPress={handleSubmit(async (values: PaymentFormValues) => onSubmit(values))}
          loading={isSubmitting}
        />
      </View>
    </Card>
  );
}
