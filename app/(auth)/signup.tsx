import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Text, View } from 'react-native';
import { z } from 'zod';

import { Button, Card, Screen, SectionHeader, TextField } from '@/src/components/ui';
import { signUpSchema } from '@/src/lib/schemas';
import { colors, spacing } from '@/src/theme/tokens';
import { useAuthStore } from '@/src/store/auth-store';

type SignUpValues = z.infer<typeof signUpSchema>;

export default function SignUpScreen() {
  const signUp = useAuthStore((state) => state.signUp);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  return (
    <Screen>
      <SectionHeader
        eyebrow="Local mode"
        title="Skip auth and keep building"
        subtitle="Account creation is deferred. This action just opens the local workspace so you can test the invoice flow."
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
          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <TextField
                label="Password"
                value={field.value}
                onChangeText={field.onChange}
                secureTextEntry
                autoCapitalize="none"
                error={errors.password?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="confirmPassword"
            render={({ field }) => (
              <TextField
                label="Confirm password"
                value={field.value}
                onChangeText={field.onChange}
                secureTextEntry
                autoCapitalize="none"
                error={errors.confirmPassword?.message}
              />
            )}
          />
          <Button
            label="Continue locally"
            loading={isSubmitting}
            onPress={handleSubmit(async (values) => {
              try {
                const result = await signUp(values.email, values.password);
                Alert.alert(
                  'Local mode enabled',
                  result.emailConfirmationRequired
                    ? 'Auth is deferred in this build.'
                    : 'You can continue straight into business setup.',
                );
                router.replace('/');
              } catch (error) {
                Alert.alert('Sign up failed', error instanceof Error ? error.message : 'Please try again.');
              }
            })}
          />
        </View>
      </Card>
    </Screen>
  );
}
