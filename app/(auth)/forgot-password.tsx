import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, View } from 'react-native';
import { z } from 'zod';

import { Button, Card, Screen, SectionHeader, TextField } from '@/src/components/ui';
import { forgotPasswordSchema } from '@/src/lib/schemas';
import { spacing } from '@/src/theme/tokens';
import { useAuthStore } from '@/src/store/auth-store';

type ForgotValues = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const sendPasswordReset = useAuthStore((state) => state.sendPasswordReset);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  return (
    <Screen>
      <SectionHeader
        eyebrow="Auth deferred"
        title="Password reset is not active"
        subtitle="This build runs fully in local mode, so there is no account recovery step to test yet."
      />
      <Card>
        <View style={{ gap: spacing.md }}>
          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextField
                label="Email"
                value={field.value}
                onChangeText={field.onChange}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email?.message}
              />
            )}
          />
          <Button
            label="Acknowledge"
            loading={isSubmitting}
            onPress={handleSubmit(async (values) => {
              try {
                await sendPasswordReset(values.email);
                Alert.alert('Local mode', 'No reset email is sent in this build.');
              } catch (error) {
                Alert.alert('Could not send reset email', error instanceof Error ? error.message : 'Please try again.');
              }
            })}
          />
        </View>
      </Card>
    </Screen>
  );
}
