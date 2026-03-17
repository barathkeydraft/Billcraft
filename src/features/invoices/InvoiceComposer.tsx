import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { z } from 'zod';

import {
  BottomActionBar,
  Button,
  Card,
  Chip,
  EmptyState,
  MotionBlock,
  Screen,
  StepShell,
  TextField,
  TotalsDock,
} from '@/src/components/ui';
import { GST_RATES } from '@/src/lib/constants';
import { amountToWordsInr, calculateInvoiceTotals } from '@/src/lib/invoice';
import { invoiceComposerSchema } from '@/src/lib/schemas';
import { formatCurrency } from '@/src/lib/utils';
import { colors, spacing } from '@/src/theme/tokens';
import type { BusinessProfile, Customer, InvoiceLineItemInput } from '@/src/types/invoice';

type InvoiceComposerValues = z.infer<typeof invoiceComposerSchema>;

type CompletedInvoice = {
  invoiceId: string;
  customerId: string;
  invoiceNumber: string;
  customerName: string;
  total: number;
  shareAgain: () => Promise<void>;
};

type InvoiceComposerProps = {
  businessProfile: BusinessProfile;
  customers: Customer[];
  initialCustomerId?: string;
  onSubmitInvoice: (values: {
    customerMode: 'existing' | 'new';
    customerId?: string;
    customer?: {
      name: string;
      phone: string;
      email?: string;
      billingAddress: string;
      state: string;
      gstin?: string;
    };
    issueDate: string;
    dueDate: string;
    placeOfSupply: string;
    notes?: string;
    items: InvoiceLineItemInput[];
  }) => Promise<CompletedInvoice>;
};

export function InvoiceComposer({
  businessProfile,
  customers,
  initialCustomerId,
  onSubmitInvoice,
}: InvoiceComposerProps) {
  const [step, setStep] = useState(0);
  const [completedInvoice, setCompletedInvoice] = useState<CompletedInvoice | null>(null);
  const {
    control,
    handleSubmit,
    watch,
    trigger,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceComposerValues>({
    resolver: zodResolver(invoiceComposerSchema) as never,
    defaultValues: {
      customerMode: initialCustomerId ? 'existing' : 'new',
      customerId: initialCustomerId || '',
      customer: {
        name: '',
        phone: '',
        email: '',
        billingAddress: '',
        state: businessProfile.state,
        gstin: '',
      },
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + businessProfile.defaultPaymentTermsDays * 24 * 3600 * 1000)
        .toISOString()
        .slice(0, 10),
      placeOfSupply: businessProfile.state,
      notes: '',
      items: [
        {
          description: '',
          hsnSac: '',
          quantity: 1,
          unit: 'pcs',
          rate: 0,
          discount: 0,
          gstRate: 18,
        },
      ],
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const customerMode = watch('customerMode');
  const selectedCustomerId = watch('customerId');
  const newCustomerState = watch('customer.state');
  const placeOfSupply = watch('placeOfSupply');
  const items = watch('items');

  const selectedCustomer = useMemo(
    () => customers.find((customer) => customer.id === selectedCustomerId),
    [customers, selectedCustomerId],
  );

  useEffect(() => {
    if (customerMode === 'existing' && selectedCustomer?.state) {
      setValue('placeOfSupply', selectedCustomer.state);
    }
  }, [customerMode, selectedCustomer, setValue]);

  useEffect(() => {
    if (customerMode === 'new' && newCustomerState) {
      setValue('placeOfSupply', newCustomerState);
    }
  }, [customerMode, newCustomerState, setValue]);

  const totals = calculateInvoiceTotals(
    businessProfile.state,
    placeOfSupply || businessProfile.state,
    items as InvoiceLineItemInput[],
  );

  async function moveNext() {
    if (step === 0) {
      const valid =
        customerMode === 'existing'
          ? await trigger(['customerMode', 'customerId', 'issueDate', 'dueDate', 'placeOfSupply'])
          : await trigger([
              'customerMode',
              'customer.name',
              'customer.phone',
              'customer.email',
              'customer.billingAddress',
              'customer.state',
              'customer.gstin',
              'issueDate',
              'dueDate',
              'placeOfSupply',
            ]);
      if (valid) {
        setStep(1);
      }
      return;
    }

    if (step === 1) {
      const valid = await trigger(['items', 'notes']);
      if (valid) {
        setStep(2);
      }
    }
  }

  async function finalize(values: InvoiceComposerValues) {
    if (values.customerMode === 'existing' && !values.customerId) {
      Alert.alert('Choose a customer', 'Pick a saved customer before continuing.');
      return;
    }

    const result = await onSubmitInvoice({
      customerMode: values.customerMode,
      customerId: values.customerId || undefined,
      customer: values.customerMode === 'new' ? (values.customer as never) : undefined,
      issueDate: values.issueDate,
      dueDate: values.dueDate,
      placeOfSupply: values.placeOfSupply,
      notes: values.notes || '',
      items: values.items as InvoiceLineItemInput[],
    });

    setCompletedInvoice(result);
    setStep(3);
  }

  function createAnother() {
    setCompletedInvoice(null);
    setStep(0);
    reset({
      customerMode: 'new',
      customerId: '',
      customer: {
        name: '',
        phone: '',
        email: '',
        billingAddress: '',
        state: businessProfile.state,
        gstin: '',
      },
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + businessProfile.defaultPaymentTermsDays * 24 * 3600 * 1000)
        .toISOString()
        .slice(0, 10),
      placeOfSupply: businessProfile.state,
      notes: '',
      items: [
        {
          description: '',
          hsnSac: '',
          quantity: 1,
          unit: 'pcs',
          rate: 0,
          discount: 0,
          gstRate: 18,
        },
      ],
    });
  }

  return (
    <Screen>
      {step === 0 ? (
        <StepShell
          eyebrow="Step 1"
          title="Choose the buyer and lock the billing basics"
          subtitle="This first stage should feel like choosing who gets billed, not wrestling a generic form."
          step={0}
          totalSteps={4}
        >
          <MotionBlock variant="step">
            <Card dark>
              <Text style={{ color: colors.inkInverse, fontWeight: '900', fontSize: 18 }}>
                Billing context
              </Text>
              <Text style={{ color: '#cbc7d2' }}>
                Seller state is {businessProfile.state}. GST treatment updates live based on place of supply.
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Chip
                  label="Existing customer"
                  tone="dark"
                  selected={customerMode === 'existing'}
                  onPress={() => setValue('customerMode', 'existing')}
                />
                <Chip
                  label="New customer"
                  tone="dark"
                  selected={customerMode === 'new'}
                  onPress={() => setValue('customerMode', 'new')}
                />
              </View>
            </Card>
          </MotionBlock>

          {customerMode === 'existing' ? (
            <Card>
              <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
                Saved buyers
              </Text>
              {customers.length === 0 ? (
                <EmptyState
                  title="No saved customers yet"
                  description="Switch to New customer and create the buyer inline without leaving the composer."
                />
              ) : (
                customers.map((customer) => (
                  <PressableLikeRow
                    key={customer.id}
                    active={selectedCustomerId === customer.id}
                    title={customer.name}
                    subtitle={`${customer.state}${customer.gstin ? ` · ${customer.gstin}` : ' · Unregistered'}`}
                    value={customer.phone}
                    onPress={() => setValue('customerId', customer.id)}
                  />
                ))
              )}
            </Card>
          ) : (
            <Card>
              <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
                New buyer
              </Text>
              <View style={{ gap: spacing.md }}>
                <Controller
                  control={control}
                  name="customer.name"
                  render={({ field }) => (
                    <TextField
                      label="Customer name"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      error={errors.customer?.name?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="customer.phone"
                  render={({ field }) => (
                    <TextField
                      label="Phone"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      error={errors.customer?.phone?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="customer.email"
                  render={({ field }) => (
                    <TextField
                      label="Email"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      error={errors.customer?.email?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="customer.billingAddress"
                  render={({ field }) => (
                    <TextField
                      label="Billing address"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      multiline
                      error={errors.customer?.billingAddress?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="customer.state"
                  render={({ field }) => (
                    <TextField
                      label="State"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      error={errors.customer?.state?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="customer.gstin"
                  render={({ field }) => (
                    <TextField
                      label="GSTIN (optional)"
                      value={field.value || ''}
                      onChangeText={field.onChange}
                      autoCapitalize="characters"
                      error={errors.customer?.gstin?.message}
                    />
                  )}
                />
              </View>
            </Card>
          )}

          <Card>
            <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
              Invoice timing
            </Text>
            <View style={{ gap: spacing.md }}>
              <Controller
                control={control}
                name="issueDate"
                render={({ field }) => (
                  <TextField
                    label="Invoice date"
                    value={field.value}
                    onChangeText={field.onChange}
                    placeholder="YYYY-MM-DD"
                    error={errors.issueDate?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="dueDate"
                render={({ field }) => (
                  <TextField
                    label="Due date"
                    value={field.value}
                    onChangeText={field.onChange}
                    placeholder="YYYY-MM-DD"
                    error={errors.dueDate?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="placeOfSupply"
                render={({ field }) => (
                  <TextField
                    label="Place of supply"
                    value={field.value}
                    onChangeText={field.onChange}
                    error={errors.placeOfSupply?.message}
                  />
                )}
              />
            </View>
          </Card>
        </StepShell>
      ) : null}

      {step === 1 ? (
        <StepShell
          eyebrow="Step 2"
          title="Build the invoice line by line"
          subtitle="Each item card feeds a live GST dock so the total never feels hidden."
          step={1}
          totalSteps={4}
        >
          {fields.map((field, index) => (
            <Card key={field.id}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
                Line item {index + 1}
              </Text>
              <View style={{ gap: spacing.md }}>
                <Controller
                  control={control}
                  name={`items.${index}.description`}
                  render={({ field }) => (
                    <TextField
                      label="Description"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.items?.[index]?.description?.message}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`items.${index}.hsnSac`}
                  render={({ field }) => (
                    <TextField
                      label="HSN/SAC"
                      value={field.value}
                      onChangeText={field.onChange}
                      error={errors.items?.[index]?.hsnSac?.message}
                    />
                  )}
                />
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <TextField
                          label="Qty"
                          value={String(field.value)}
                          onChangeText={field.onChange}
                          keyboardType="numeric"
                          error={errors.items?.[index]?.quantity?.message}
                        />
                      )}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={control}
                      name={`items.${index}.unit`}
                      render={({ field }) => (
                        <TextField
                          label="Unit"
                          value={field.value}
                          onChangeText={field.onChange}
                          error={errors.items?.[index]?.unit?.message}
                        />
                      )}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={control}
                      name={`items.${index}.rate`}
                      render={({ field }) => (
                        <TextField
                          label="Rate"
                          value={String(field.value)}
                          onChangeText={field.onChange}
                          keyboardType="numeric"
                          error={errors.items?.[index]?.rate?.message}
                        />
                      )}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Controller
                      control={control}
                      name={`items.${index}.discount`}
                      render={({ field }) => (
                        <TextField
                          label="Discount"
                          value={String(field.value || 0)}
                          onChangeText={field.onChange}
                          keyboardType="numeric"
                          error={errors.items?.[index]?.discount?.message}
                        />
                      )}
                    />
                  </View>
                </View>
                <Text style={{ color: colors.inkMuted, fontWeight: '800' }}>GST rate</Text>
                <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                  {GST_RATES.map((rate) => (
                    <Chip
                      key={rate}
                      label={`${rate}%`}
                      selected={watch(`items.${index}.gstRate`) === rate}
                      onPress={() => setValue(`items.${index}.gstRate`, rate)}
                    />
                  ))}
                </View>
                {fields.length > 1 ? (
                  <Button label="Remove line item" variant="ghost" onPress={() => remove(index)} />
                ) : null}
              </View>
            </Card>
          ))}

          <Card>
            <Button
              label="Add line item"
              variant="ghost"
              icon="plus"
              onPress={() =>
                append({
                  description: '',
                  hsnSac: '',
                  quantity: 1,
                  unit: 'pcs',
                  rate: 0,
                  discount: 0,
                  gstRate: 18,
                })
              }
            />
            <Controller
              control={control}
              name="notes"
              render={({ field }) => (
                <TextField
                  label="Notes"
                  value={field.value || ''}
                  onChangeText={field.onChange}
                  multiline
                  error={errors.notes?.message}
                />
              )}
            />
          </Card>
          <TotalsDock
            total={formatCurrency(totals.total)}
            taxLabel={totals.gst.isInterState ? 'IGST' : 'GST split'}
            taxValue={
              totals.gst.isInterState
                ? formatCurrency(totals.gst.igst)
                : `${formatCurrency(totals.gst.cgst)} + ${formatCurrency(totals.gst.sgst)}`
            }
            note={totals.gst.isInterState ? 'Inter-state invoice detected.' : 'Intra-state split stays balanced across CGST and SGST.'}
          />
        </StepShell>
      ) : null}

      {step === 2 ? (
        <StepShell
          eyebrow="Step 3"
          title="Review with confidence before sharing"
          subtitle="The review stage highlights compliance cues, amount in words, and the exact GST treatment being applied."
          step={2}
          totalSteps={4}
        >
          <Card dark>
            <Text style={{ color: colors.inkInverse, fontWeight: '900', fontSize: 18 }}>
              GST summary
            </Text>
            <Text style={{ color: '#cbc7d2' }}>
              Seller state: {businessProfile.state} · Place of supply: {placeOfSupply}
            </Text>
            <Text style={{ color: colors.inkInverse, fontSize: 32, fontWeight: '900' }}>
              {formatCurrency(totals.total)}
            </Text>
            <Text style={{ color: colors.accentLime, fontFamily: businessProfile.logoUri ? undefined : undefined }}>
              {amountToWordsInr(totals.total)}
            </Text>
          </Card>
          <Card>
            <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
              Tax breakdown
            </Text>
            <ReviewRow label="Subtotal" value={formatCurrency(totals.subtotal)} />
            <ReviewRow label="Discount" value={formatCurrency(totals.discountTotal)} />
            <ReviewRow label="Taxable value" value={formatCurrency(totals.taxableAmount)} />
            <ReviewRow label="CGST" value={formatCurrency(totals.gst.cgst)} />
            <ReviewRow label="SGST" value={formatCurrency(totals.gst.sgst)} />
            <ReviewRow label="IGST" value={formatCurrency(totals.gst.igst)} />
            <ReviewRow label="Grand total" value={formatCurrency(totals.total)} strong />
          </Card>
          <Card>
            <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
              Readiness check
            </Text>
            <Text style={{ color: colors.inkMuted }}>
              GSTIN on supplier: {businessProfile.gstin}
            </Text>
            <Text style={{ color: colors.inkMuted }}>
              Buyer: {customerMode === 'existing' ? selectedCustomer?.name || 'Saved buyer' : watch('customer.name') || 'New buyer'}
            </Text>
            <Text style={{ color: colors.inkMuted }}>
              {totals.gst.isInterState ? 'Inter-state case: IGST applies.' : 'Intra-state case: CGST and SGST apply.'}
            </Text>
          </Card>
        </StepShell>
      ) : null}

      {step === 3 && completedInvoice ? (
        <StepShell
          eyebrow="Step 4"
          title="Invoice issued and ready to move"
          subtitle="The PDF has been generated. From here, re-share, jump to the invoice detail, or start another issue cycle."
          step={3}
          totalSteps={4}
        >
          <Card dark>
            <Text style={{ color: colors.accentLime, fontWeight: '900', fontSize: 14, letterSpacing: 1 }}>
              SHARE READY
            </Text>
            <Text style={{ color: colors.inkInverse, fontWeight: '900', fontSize: 28 }}>
              {completedInvoice.invoiceNumber}
            </Text>
            <Text style={{ color: '#cbc7d2' }}>
              {completedInvoice.customerName} · {formatCurrency(completedInvoice.total)}
            </Text>
          </Card>
          <BottomActionBar>
            <Button
              label="Share again"
              variant="lime"
              icon="share-2"
              onPress={async () => {
                try {
                  await completedInvoice.shareAgain();
                } catch (error) {
                  Alert.alert('Share failed', error instanceof Error ? error.message : 'Please try again.');
                }
              }}
            />
            <Button
              label="Open invoice"
              variant="primary"
              icon="arrow-up-right"
              onPress={() => router.replace(`/invoices/${completedInvoice.invoiceId}`)}
            />
            <Button
              label="Create another"
              variant="ghost"
              icon="rotate-cw"
              onPress={createAnother}
            />
            <Button
              label="Open customer"
              variant="ghost"
              icon="user"
              onPress={() => router.push(`/customers/${completedInvoice.customerId}`)}
            />
          </BottomActionBar>
        </StepShell>
      ) : null}

      {step < 3 ? (
        <BottomActionBar>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            {step > 0 ? (
              <View style={{ flex: 1 }}>
                <Button label="Back" variant="ghost" onPress={() => setStep(step - 1)} />
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              {step < 2 ? (
                <Button label="Continue" variant="lime" onPress={moveNext} />
              ) : (
                <Button
                  label="Generate PDF and share"
                  variant="primary"
                  onPress={handleSubmit(async (values: InvoiceComposerValues) => finalize(values))}
                  loading={isSubmitting}
                />
              )}
            </View>
          </View>
        </BottomActionBar>
      ) : null}
    </Screen>
  );
}

function PressableLikeRow({
  title,
  subtitle,
  value,
  onPress,
  active,
}: {
  title: string;
  subtitle: string;
  value: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <View
      style={{
        borderRadius: 18,
        borderWidth: 1,
        borderColor: active ? colors.accentLime : colors.borderSoft,
        backgroundColor: active ? '#f7fbcf' : colors.surfaceLightAlt,
      }}
    >
      <Button
        label={title}
        fullWidth
        variant="ghost"
        onPress={onPress}
        icon="chevron-right"
      />
      <View style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.xxs }}>
        <Text style={{ color: colors.inkMuted }}>{subtitle}</Text>
        <Text style={{ color: colors.inkPrimary, fontWeight: '700' }}>{value}</Text>
      </View>
    </View>
  );
}

function ReviewRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: spacing.xs,
      }}
    >
      <Text style={{ color: colors.inkMuted, fontWeight: strong ? '800' : '600' }}>{label}</Text>
      <Text
        style={{
          color: colors.inkPrimary,
          fontWeight: strong ? '900' : '800',
          fontFamily: strong ? undefined : undefined,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
