import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Text, View } from 'react-native';
import { z } from 'zod';

import { Button, Card, Screen, SectionHeader, TextField } from '@/src/components/ui';
import { loginSchema } from '@/src/lib/schemas';
import { colors, spacing } from '@/src/theme/tokens';
import { useAuthStore } from '@/src/store/auth-store';

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <Screen>
      <SectionHeader
        eyebrow="Saffron Invoice"
        title="Auth is paused for now"
        subtitle="This screen is no longer part of the default flow. You can jump straight into the local invoice workspace."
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
          <Button
            label="Continue locally"
            loading={isSubmitting}
            onPress={handleSubmit(async (values) => {
              try {
                await signIn(values.email, values.password);
                router.replace('/');
              } catch (error) {
                Alert.alert('Sign in failed', error instanceof Error ? error.message : 'Please try again.');
              }
            })}
          />
        </View>
      </Card>
    </Screen>
  );
}
