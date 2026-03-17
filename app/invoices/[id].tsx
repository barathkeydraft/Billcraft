import { useFocusEffect } from '@react-navigation/native';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';

import {
  BottomActionBar,
  Button,
  Card,
  EmptyState,
  LedgerRow,
  MotionBlock,
  Screen,
  SectionHeader,
  StatusBadge,
} from '@/src/components/ui';
import { addPaymentRecord, getInvoiceDetail } from '@/src/db/repository';
import { PaymentForm } from '@/src/features/payments/PaymentForm';
import { shareInvoicePdf } from '@/src/lib/pdf';
import { formatCurrency, formatDate } from '@/src/lib/utils';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import type { InvoiceDetail } from '@/src/types/invoice';

export default function InvoiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const notifyDataChanged = useAppStore((state) => state.notifyDataChanged);
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!user || !id) return;
      setInvoice(getInvoiceDetail(user.id, id));
    }, [user, id, dataVersion]),
  );

  if (!user || !invoice) {
    return (
      <Screen>
        <EmptyState title="Invoice not found" description="This invoice may not exist in the current device profile." />
      </Screen>
    );
  }

  const taxLabel = invoice.isInterState ? 'IGST' : 'CGST + SGST';
  const taxValue = invoice.isInterState
    ? formatCurrency(invoice.igstTotal)
    : `${formatCurrency(invoice.cgstTotal)} + ${formatCurrency(invoice.sgstTotal)}`;

  return (
    <Screen>
      <MotionBlock variant="screen">
        <SectionHeader
          eyebrow={invoice.invoiceNumber}
          title={invoice.customerName}
          subtitle={`${formatDate(invoice.issueDate)} issued · Due ${formatDate(invoice.dueDate)} · ${invoice.placeOfSupply}`}
        />
      </MotionBlock>

      <MotionBlock index={1}>
        <Card dark>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: spacing.md,
            }}
          >
            <View style={{ flex: 1, gap: spacing.xs }}>
              <Text style={{ color: colors.accentSaffronSoft, fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>
                GST INVOICE
              </Text>
              <Text style={{ color: colors.inkInverse, fontSize: 34, fontWeight: '900' }}>
                {formatCurrency(invoice.total)}
              </Text>
              <Text style={{ color: '#cbc7d2' }}>
                Paid {formatCurrency(invoice.totalPaid)} · Outstanding {formatCurrency(invoice.balanceDue)}
              </Text>
            </View>
            <StatusBadge status={invoice.status} />
          </View>
          <View
            style={{
              flexDirection: 'row',
              gap: spacing.sm,
              marginTop: spacing.md,
            }}
          >
            <MetricPanel label="Taxable" value={formatCurrency(invoice.taxableAmount)} />
            <MetricPanel label={taxLabel} value={taxValue} mono={invoice.isInterState} />
          </View>
        </Card>
      </MotionBlock>

      <MotionBlock index={2}>
        <Card>
          <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
            Compliance snapshot
          </Text>
          <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
            <SnapshotRow label="Supplier GSTIN" value={invoice.businessGstin} mono />
            <SnapshotRow label="Buyer GSTIN" value={invoice.customerGstin || 'Unregistered buyer'} mono={Boolean(invoice.customerGstin)} />
            <SnapshotRow label="Place of supply" value={invoice.placeOfSupply} />
            <SnapshotRow label="Tax treatment" value={invoice.isInterState ? 'Inter-state · IGST' : 'Intra-state · CGST + SGST'} />
          </View>
        </Card>
      </MotionBlock>

      <MotionBlock index={3}>
        <Card>
          <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
            Line items
          </Text>
          <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
            {invoice.items.map((item) => (
              <LedgerRow
                key={item.id}
                mono={item.hsnSac}
                title={item.description}
                subtitle={`${item.quantity} ${item.unit} · ${item.gstRate}% GST`}
                amount={formatCurrency(item.totalAmount)}
                rightNote={formatCurrency(item.taxableAmount)}
                status={invoice.status}
              />
            ))}
          </View>
        </Card>
      </MotionBlock>

      <MotionBlock index={4}>
        <Card>
          <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
            Payment timeline
          </Text>
          <Text style={{ color: colors.inkMuted }}>
            Record manual collections here and the balance status updates locally.
          </Text>
          <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
            {invoice.payments.length === 0 ? (
              <EmptyState
                title="No payments recorded yet"
                description="This invoice is still being tracked as outstanding on the device."
              />
            ) : (
              invoice.payments.map((payment) => (
                <LedgerRow
                  key={payment.id}
                  mono={payment.mode.toUpperCase()}
                  title={formatDate(payment.date)}
                  subtitle={payment.referenceNote || 'Manual payment entry'}
                  amount={formatCurrency(payment.amount)}
                  rightNote="Collected"
                  status={invoice.status}
                />
              ))
            )}
          </View>
        </Card>
      </MotionBlock>

      <MotionBlock index={5}>
        {showPaymentForm ? (
          <Card>
            <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
              Record a payment
            </Text>
            <View style={{ marginTop: spacing.sm }}>
              <PaymentForm
                defaultDate={new Date().toISOString().slice(0, 10)}
                onSubmit={async (values) => {
                  try {
                    const updated = addPaymentRecord(user.id, invoice.id, {
                      date: `${values.date}T00:00:00.000Z`,
                      amount: values.amount,
                      mode: values.mode,
                      referenceNote: values.referenceNote || null,
                    });
                    setInvoice(updated);
                    notifyDataChanged();
                    setShowPaymentForm(false);
                  } catch (error) {
                    Alert.alert('Payment could not be added', error instanceof Error ? error.message : 'Please try again.');
                  }
                }}
              />
            </View>
          </Card>
        ) : null}
      </MotionBlock>

      <BottomActionBar>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {!showPaymentForm ? (
            <Button label="Record payment" variant="ghost" fullWidth={false} onPress={() => setShowPaymentForm(true)} />
          ) : (
            <Button label="Hide form" variant="ghost" fullWidth={false} onPress={() => setShowPaymentForm(false)} />
          )}
          <Button
            label="Share PDF"
            fullWidth={false}
            onPress={async () => {
              try {
                await shareInvoicePdf(invoice);
              } catch (error) {
                Alert.alert('PDF could not be shared', error instanceof Error ? error.message : 'Please try again.');
              }
            }}
          />
          <Button
            label="Open buyer"
            variant="secondary"
            fullWidth={false}
            onPress={() => router.push(`/customers/${invoice.customerId}`)}
          />
        </View>
      </BottomActionBar>
    </Screen>
  );
}

function SnapshotRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: spacing.md,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: colors.inkMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text
        style={{
          flex: 1,
          textAlign: 'right',
          color: colors.inkPrimary,
          fontFamily: mono ? typography.mono : typography.body,
          fontWeight: '700',
        }}
      >
        {value}
      </Text>
    </View>
  );
}

function MetricPanel({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View
      style={{
        flex: 1,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceDarkAlt,
        padding: spacing.md,
        gap: spacing.xs,
      }}
    >
      <Text style={{ color: '#cbc7d2', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text
        style={{
          color: colors.inkInverse,
          fontSize: 17,
          fontWeight: '900',
          fontFamily: mono ? typography.mono : typography.body,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
