import * as ImagePicker from 'expo-image-picker';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Text, View } from 'react-native';
import { useMemo, useState } from 'react';
import { z } from 'zod';

import {
  BottomActionBar,
  Button,
  Card,
  Chip,
  MotionBlock,
  Screen,
  StepShell,
  TextField,
} from '@/src/components/ui';
import { INDIAN_STATES } from '@/src/lib/constants';
import { businessProfileSchema } from '@/src/lib/schemas';
import { formatCurrency } from '@/src/lib/utils';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

export type BusinessProfileFormValues = z.infer<typeof businessProfileSchema>;

type BusinessSetupWizardProps = {
  defaultValues?: Partial<BusinessProfileFormValues>;
  onSubmit: (values: BusinessProfileFormValues) => Promise<void> | void;
};

const onboardingSteps = [
  {
    eyebrow: 'Step 1',
    title: 'Shape how your business appears on every invoice',
    subtitle:
      'Identity comes first: this is the supplier block buyers see before they read the amount.',
  },
  {
    eyebrow: 'Step 2',
    title: 'Tune your billing defaults for speed',
    subtitle:
      'Set the address, prefix, and terms once so the composer can feel like a one-handed flow later.',
  },
  {
    eyebrow: 'Step 3',
    title: 'Wire in the payout details you want buyers to use',
    subtitle:
      'Bank, UPI, logo, and signature turn the review screen into a share-ready invoice instead of a draft.',
  },
] as const;

export function BusinessSetupWizard({ defaultValues, onSubmit }: BusinessSetupWizardProps) {
  const [step, setStep] = useState(0);
  const {
    control,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BusinessProfileFormValues>({
    resolver: zodResolver(businessProfileSchema) as never,
    defaultValues: {
      legalName: defaultValues?.legalName || '',
      tradeName: defaultValues?.tradeName || '',
      gstin: defaultValues?.gstin || '',
      phone: defaultValues?.phone || '',
      email: defaultValues?.email || '',
      address: defaultValues?.address || '',
      state: defaultValues?.state || 'Karnataka',
      pincode: defaultValues?.pincode || '',
      invoicePrefix: defaultValues?.invoicePrefix || 'INV',
      defaultPaymentTermsDays: defaultValues?.defaultPaymentTermsDays || 7,
      bankAccountName: defaultValues?.bankAccountName || '',
      bankName: defaultValues?.bankName || '',
      bankAccountNumber: defaultValues?.bankAccountNumber || '',
      bankIfsc: defaultValues?.bankIfsc || '',
      upiId: defaultValues?.upiId || '',
      logoUri: defaultValues?.logoUri || '',
      signatureUri: defaultValues?.signatureUri || '',
    },
  });

  const values = watch();

  const invoicePreviewNumber = useMemo(() => {
    const prefix = (values.invoicePrefix || 'INV').slice(0, 8).toUpperCase();
    return `${prefix}/FY25-26/0001`;
  }, [values.invoicePrefix]);

  async function pickAsset(field: 'logoUri' | 'signatureUri') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to add a logo or signature.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setValue(field, result.assets[0].uri);
    }
  }

  async function moveNext() {
    const fields =
      step === 0
        ? ['legalName', 'tradeName', 'gstin', 'phone', 'email', 'state']
        : step === 1
          ? ['address', 'pincode', 'invoicePrefix', 'defaultPaymentTermsDays']
          : ['bankAccountName', 'bankName', 'bankAccountNumber', 'bankIfsc', 'upiId', 'logoUri', 'signatureUri'];

    const valid = await trigger(fields as never);
    if (valid) {
      setStep((current) => Math.min(current + 1, 2));
    }
  }

  return (
    <Screen>
      <StepShell
        eyebrow={onboardingSteps[step].eyebrow}
        title={onboardingSteps[step].title}
        subtitle={onboardingSteps[step].subtitle}
        step={step}
        totalSteps={3}
      >
        {step === 0 ? (
          <>
            <MotionBlock variant="step">
              <Card dark>
                <Text style={{ color: colors.inkInverse, fontSize: 18, fontWeight: '900' }}>
                  Tax invoice only
                </Text>
                <Text style={{ color: '#cdc8d3' }}>
                  Saffron Invoice only issues GST tax invoices, so your GSTIN and registered state are treated as first-class data.
                </Text>
                <View
                  style={{
                    marginTop: spacing.sm,
                    borderRadius: radii.md,
                    backgroundColor: colors.surfaceDarkAlt,
                    padding: spacing.md,
                    gap: spacing.xs,
                  }}
                >
                  <Text style={{ color: colors.accentLime, fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>
                    SUPPLIER PREVIEW
                  </Text>
                  <Text style={{ color: colors.inkInverse, fontSize: 20, fontWeight: '900' }}>
                    {values.tradeName || values.legalName || 'Your business name'}
                  </Text>
                  <Text style={{ color: '#cdc8d3' }}>
                    {values.legalName ? `Legal name: ${values.legalName}` : 'Legal name will appear beneath the trade name if different.'}
                  </Text>
                  <Text style={{ color: '#cdc8d3' }}>
                    {values.gstin ? `GSTIN ${values.gstin}` : 'Add your 15-character GSTIN to unlock GST invoice issuing.'}
                  </Text>
                </View>
              </Card>
            </MotionBlock>

            <Card>
              <View style={{ gap: spacing.md }}>
                <Controller
                  control={control}
                  name="legalName"
                  render={({ field }) => (
                    <TextField
                      label="Legal name"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.legalName?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="tradeName"
                  render={({ field }) => (
                    <TextField
                      label="Trade name (optional)"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      error={errors.tradeName?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="gstin"
                  render={({ field }) => (
                    <TextField
                      label="GSTIN"
                      value={field.value}
                      onChangeText={field.onChange}
                      autoCapitalize="characters"
                      error={errors.gstin?.message}
                    />
                  )}
                />
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <View style={{ flex: 1 }}>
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
                  </View>
                  <View style={{ flex: 1 }}>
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
                  </View>
                </View>
                <View style={{ gap: spacing.sm }}>
                  <Text
                    style={{
                      color: colors.inkMuted,
                      fontSize: 12,
                      fontWeight: '700',
                      letterSpacing: 0.6,
                      textTransform: 'uppercase',
                    }}
                  >
                    Registered state
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                    {INDIAN_STATES.slice(0, 10).map((state) => (
                      <Chip
                        key={state}
                        label={state}
                        selected={values.state === state}
                        onPress={() => setValue('state', state)}
                      />
                    ))}
                  </View>
                  <Controller
                    control={control}
                    name="state"
                    render={({ field }) => (
                      <TextField
                        label="Or type another state"
                        value={field.value}
                        onChangeText={field.onChange}
                        error={errors.state?.message}
                      />
                    )}
                  />
                </View>
              </View>
            </Card>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <MotionBlock variant="step">
              <Card dark>
                <Text style={{ color: colors.inkInverse, fontSize: 18, fontWeight: '900' }}>
                  Billing defaults preview
                </Text>
                <View style={{ gap: spacing.sm }}>
                  <View
                    style={{
                      marginTop: spacing.sm,
                      borderRadius: radii.md,
                      backgroundColor: colors.surfaceDarkAlt,
                      padding: spacing.md,
                      gap: spacing.xs,
                    }}
                  >
                    <Text style={{ color: colors.accentSaffronSoft, fontFamily: typography.mono, fontSize: 14 }}>
                      {invoicePreviewNumber}
                    </Text>
                    <Text style={{ color: colors.inkInverse, fontSize: 16, fontWeight: '800' }}>
                      Due in {values.defaultPaymentTermsDays || 0} days
                    </Text>
                    <Text style={{ color: '#cdc8d3' }}>
                      {values.address || 'Your business address will appear here on the invoice PDF.'}
                    </Text>
                    <Text style={{ color: '#cdc8d3' }}>
                      {values.state} {values.pincode ? `· ${values.pincode}` : ''}
                    </Text>
                  </View>
                  <Text style={{ color: '#cdc8d3' }}>
                    This is the setup that makes the invoice composer feel like filling a single confident flow instead of retyping defaults.
                  </Text>
                </View>
              </Card>
            </MotionBlock>

            <Card>
              <View style={{ gap: spacing.md }}>
                <Controller
                  control={control}
                  name="address"
                  render={({ field }) => (
                    <TextField
                      label="Business address"
                      value={field.value}
                      onChangeText={field.onChange}
                      multiline
                      error={errors.address?.message}
                    />
                  )}
                />
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={control}
                      name="pincode"
                      render={({ field }) => (
                        <TextField
                          label="Pincode"
                          value={field.value}
                          onChangeText={field.onChange}
                          keyboardType="numeric"
                          error={errors.pincode?.message}
                        />
                      )}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={control}
                      name="invoicePrefix"
                      render={({ field }) => (
                        <TextField
                          label="Invoice prefix"
                          value={field.value}
                          onChangeText={field.onChange}
                          autoCapitalize="characters"
                          error={errors.invoicePrefix?.message}
                        />
                      )}
                    />
                  </View>
                </View>
                <Controller
                  control={control}
                  name="defaultPaymentTermsDays"
                  render={({ field }) => (
                    <TextField
                      label="Default payment terms (days)"
                      value={String(field.value)}
                      onChangeText={field.onChange}
                      keyboardType="numeric"
                      error={errors.defaultPaymentTermsDays?.message}
                    />
                  )}
                />
              </View>
            </Card>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <MotionBlock variant="step">
              <Card dark>
                <Text style={{ color: colors.inkInverse, fontSize: 18, fontWeight: '900' }}>
                  Payout block preview
                </Text>
                <View
                  style={{
                    marginTop: spacing.sm,
                    borderRadius: radii.md,
                    backgroundColor: colors.surfaceDarkAlt,
                    padding: spacing.md,
                    gap: spacing.xs,
                  }}
                >
                  <Text style={{ color: colors.accentTealSoft, fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>
                    PAYMENT DETAILS
                  </Text>
                  <Text style={{ color: colors.inkInverse, fontSize: 16, fontWeight: '800' }}>
                    {values.bankAccountName || 'Account holder name'}
                  </Text>
                  <Text style={{ color: '#cdc8d3' }}>
                    {values.bankName || 'Bank name'} {values.bankIfsc ? `· ${values.bankIfsc}` : ''}
                  </Text>
                  <Text style={{ color: '#cdc8d3' }}>
                    {values.bankAccountNumber || 'Account number'}
                  </Text>
                  <Text style={{ color: '#cdc8d3' }}>
                    {values.upiId ? `UPI ${values.upiId}` : 'Optional UPI ID makes sharing faster in WhatsApp and email flows.'}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <View
                    style={{
                      flex: 1,
                      borderRadius: radii.sm,
                      borderWidth: 1,
                      borderColor: colors.borderStrong,
                      padding: spacing.sm,
                    }}
                  >
                    <Text style={{ color: colors.inkInverse, fontWeight: '800' }}>Logo</Text>
                    <Text style={{ color: '#cdc8d3' }}>{values.logoUri ? 'Attached' : 'Optional'}</Text>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      borderRadius: radii.sm,
                      borderWidth: 1,
                      borderColor: colors.borderStrong,
                      padding: spacing.sm,
                    }}
                  >
                    <Text style={{ color: colors.inkInverse, fontWeight: '800' }}>Signature</Text>
                    <Text style={{ color: '#cdc8d3' }}>{values.signatureUri ? 'Attached' : 'Optional'}</Text>
                  </View>
                </View>
              </Card>
            </MotionBlock>

            <Card>
              <View style={{ gap: spacing.md }}>
                <Controller
                  control={control}
                  name="bankAccountName"
                  render={({ field }) => (
                    <TextField
                      label="Bank account name"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.bankAccountName?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="bankName"
                  render={({ field }) => (
                    <TextField
                      label="Bank name"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.bankName?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="bankAccountNumber"
                  render={({ field }) => (
                    <TextField
                      label="Account number"
                      value={field.value}
                      onChangeText={field.onChange}
                      keyboardType="numeric"
                      error={errors.bankAccountNumber?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="bankIfsc"
                  render={({ field }) => (
                    <TextField
                      label="IFSC"
                      value={field.value}
                      onChangeText={field.onChange}
                      autoCapitalize="characters"
                      error={errors.bankIfsc?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="upiId"
                  render={({ field }) => (
                    <TextField
                      label="UPI ID (optional)"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      autoCapitalize="none"
                      error={errors.upiId?.message}
                    />
                  )}
                />
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <View style={{ flex: 1, gap: spacing.sm }}>
                    <Text style={{ color: colors.inkMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
                      Logo
                    </Text>
                    <Button
                      label={values.logoUri ? 'Replace logo' : 'Attach logo'}
                      variant="secondary"
                      fullWidth={false}
                      onPress={() => pickAsset('logoUri')}
                    />
                  </View>
                  <View style={{ flex: 1, gap: spacing.sm }}>
                    <Text style={{ color: colors.inkMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
                      Signature
                    </Text>
                    <Button
                      label={values.signatureUri ? 'Replace signature' : 'Attach signature'}
                      variant="secondary"
                      fullWidth={false}
                      onPress={() => pickAsset('signatureUri')}
                    />
                  </View>
                </View>
              </View>
            </Card>

            <Card>
              <Text style={{ color: colors.inkMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
                Confidence check
              </Text>
              <Text style={{ color: colors.inkPrimary, fontSize: 17, fontWeight: '900', marginTop: spacing.xs }}>
                Your first GST invoice can land with ₹{formatCurrency(25250).replace('₹', '')} clarity.
              </Text>
              <Text style={{ color: colors.inkMuted, marginTop: spacing.xs }}>
                The review screen will automatically surface supplier details, buyer details, tax split, amount in words, and payout instructions from what you set here.
              </Text>
            </Card>
          </>
        ) : null}
      </StepShell>

      <BottomActionBar>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          {step > 0 ? (
            <Button label="Back" variant="ghost" fullWidth={false} onPress={() => setStep((current) => current - 1)} />
          ) : null}
          {step < 2 ? (
            <Button label="Continue" fullWidth={false} onPress={moveNext} />
          ) : (
            <Button
              label="Save business setup"
              loading={isSubmitting}
              fullWidth={false}
              onPress={handleSubmit(async (formValues) => onSubmit(formValues))}
            />
          )}
        </View>
      </BottomActionBar>
    </Screen>
  );
}
