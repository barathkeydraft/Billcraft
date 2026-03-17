import { useFocusEffect } from '@react-navigation/native';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';

import {
  Button,
  Card,
  CustomerVaultCard,
  EmptyState,
  LedgerRow,
  MotionBlock,
  QuickActionRow,
  Screen,
  SectionHeader,
} from '@/src/components/ui';
import { getCustomer, getCustomerInvoiceSummary, listInvoices } from '@/src/db/repository';
import { formatCurrency, formatDate } from '@/src/lib/utils';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import type { Customer, Invoice } from '@/src/types/invoice';

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((state) => state.user);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!user || !id) return;
      setCustomer(getCustomer(user.id, id) ?? null);
      setInvoices(listInvoices(user.id).filter((invoice) => invoice.customerId === id));
    }, [user, id, dataVersion]),
  );

  if (!user || !customer) {
    return (
      <Screen>
        <EmptyState title="Customer not found" description="This buyer is not available in the current device profile." />
      </Screen>
    );
  }

  const summary = getCustomerInvoiceSummary(user.id, customer.id);

  return (
    <Screen>
      <MotionBlock variant="screen">
        <SectionHeader
          eyebrow="Buyer vault"
          title={customer.name}
          subtitle={`${summary.count} invoices tracked locally · ${formatCurrency(summary.outstanding)} still outstanding`}
        />
      </MotionBlock>

      <MotionBlock index={1}>
        <CustomerVaultCard
          name={customer.name}
          state={customer.state}
          outstanding={formatCurrency(summary.outstanding)}
          countLabel={`${summary.count}`}
          gstin={customer.gstin}
          onQuickInvoice={() => router.push(`/invoices/new?customerId=${customer.id}`)}
        />
      </MotionBlock>

      <MotionBlock index={2}>
        <QuickActionRow
          actions={[
            {
              label: 'New Invoice',
              icon: 'plus',
              tone: 'lime',
              onPress: () => router.push(`/invoices/new?customerId=${customer.id}`),
            },
            {
              label: 'All Invoices',
              icon: 'archive',
              tone: 'dark',
              onPress: () => router.push('/(tabs)/invoices'),
            },
            {
              label: 'Home',
              icon: 'home',
              tone: 'teal',
              onPress: () => router.push('/(tabs)'),
            },
          ]}
        />
      </MotionBlock>

      <MotionBlock index={3}>
        <Card dark>
          <Text style={{ color: colors.accentLime, fontSize: 12, fontWeight: '800', letterSpacing: 1 }}>
            BUYER PROFILE
          </Text>
          <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
            <ProfileRow label="Phone" value={customer.phone} />
            {customer.email ? <ProfileRow label="Email" value={customer.email} /> : null}
            <ProfileRow label="State" value={customer.state} />
            <ProfileRow
              label="GSTIN"
              value={customer.gstin || 'Unregistered buyer'}
              mono={Boolean(customer.gstin)}
            />
            <View
              style={{
                borderRadius: radii.md,
                backgroundColor: colors.surfaceDarkAlt,
                padding: spacing.md,
                gap: spacing.xs,
              }}
            >
              <Text style={{ color: '#cbc7d2', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
                Billing address
              </Text>
              <Text style={{ color: colors.inkInverse, lineHeight: 22 }}>{customer.billingAddress}</Text>
            </View>
          </View>
        </Card>
      </MotionBlock>

      <MotionBlock index={4}>
        <Card>
          <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
            Invoice history
          </Text>
          <Text style={{ color: colors.inkMuted }}>
            Use this ledger to jump straight into follow-up, payments, and re-sharing.
          </Text>
          <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
            {invoices.length === 0 ? (
              <EmptyState
                title="No invoices for this buyer yet"
                description="Issue the first invoice from here and this profile becomes a mini history hub."
                action={
                  <Button
                    label="Create first invoice"
                    fullWidth={false}
                    onPress={() => router.push(`/invoices/new?customerId=${customer.id}`)}
                  />
                }
              />
            ) : (
              invoices.map((invoice) => (
                <LedgerRow
                  key={invoice.id}
                  onPress={() => router.push(`/invoices/${invoice.id}`)}
                  mono={invoice.invoiceNumber}
                  title={formatDate(invoice.issueDate)}
                  subtitle={`Due ${formatDate(invoice.dueDate)}`}
                  amount={formatCurrency(invoice.total)}
                  rightNote={invoice.balanceDue > 0 ? `${formatCurrency(invoice.balanceDue)} open` : 'Settled'}
                  status={invoice.status}
                  urgent={invoice.status === 'overdue'}
                />
              ))
            )}
          </View>
        </Card>
      </MotionBlock>
    </Screen>
  );
}

function ProfileRow({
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
      <Text style={{ color: '#cbc7d2', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text
        style={{
          flex: 1,
          color: colors.inkInverse,
          textAlign: 'right',
          fontFamily: mono ? typography.mono : typography.body,
          fontWeight: '700',
        }}
      >
        {value}
      </Text>
    </View>
  );
}
