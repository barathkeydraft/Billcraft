import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';

import {
  Card,
  EmptyState,
  HeroSummaryCard,
  LedgerRow,
  MotionBlock,
  QuickActionRow,
  Screen,
  SectionHeader,
} from '@/src/components/ui';
import { getDashboardSummary } from '@/src/db/repository';
import { formatCurrency, formatDate } from '@/src/lib/utils';
import { colors } from '@/src/theme/tokens';
import type { DashboardSummary } from '@/src/types/invoice';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function HomeScreen() {
  const user = useAuthStore((state) => state.user);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setSummary(getDashboardSummary(user.id));
    }, [user, dataVersion]),
  );

  if (!user || !summary) {
    return null;
  }

  return (
    <Screen>
      <MotionBlock variant="screen">
        <SectionHeader
          eyebrow="Cash cockpit"
          title="Send faster. Collect faster."
          subtitle="A compact command view for issued invoices, collected cash, and the next action that gets money moving."
        />
      </MotionBlock>
      <MotionBlock index={1}>
        <HeroSummaryCard
          title="This month"
          subtitle="Issued, collected, and outstanding in one live view"
          amount={formatCurrency(summary.outstanding)}
          footerLabel="Outstanding balance across all open GST invoices"
          metrics={[
            { label: 'Issued', value: formatCurrency(summary.issuedThisMonth), tone: 'light' },
            { label: 'Collected', value: formatCurrency(summary.collectedThisMonth), tone: 'teal' },
            { label: 'Open', value: `${summary.recentInvoices.length} recent`, tone: 'lime' },
          ]}
        />
      </MotionBlock>
      <MotionBlock index={2}>
        <QuickActionRow
          actions={[
            { label: 'New Invoice', icon: 'plus', tone: 'lime', onPress: () => router.push('/invoices/new') },
            {
              label: 'Add Customer',
              icon: 'users',
              tone: 'dark',
              onPress: () => router.push('/customers/new'),
            },
            {
              label: 'Record Payment',
              icon: 'arrow-down-left',
              tone: 'teal',
              onPress: () =>
                summary.recentInvoices[0]
                  ? router.push(`/invoices/${summary.recentInvoices[0].id}`)
                  : router.push('/(tabs)/invoices'),
            },
          ]}
        />
      </MotionBlock>
      <MotionBlock index={3}>
        <Card>
          <Text style={{ fontSize: 18, fontWeight: '900', color: colors.inkPrimary }}>
            Recent invoice ledger
          </Text>
          {summary.recentInvoices.length === 0 ? (
            <EmptyState
              title="No invoices yet"
              description="Once you issue your first invoice, this ledger will surface the most recent cash movement."
            />
          ) : (
            summary.recentInvoices.map((invoice) => (
              <LedgerRow
                key={invoice.id}
                onPress={() => router.push(`/invoices/${invoice.id}`)}
                mono={invoice.invoiceNumber}
                title={invoice.customerName}
                subtitle={formatDate(invoice.issueDate)}
                amount={formatCurrency(invoice.total)}
                rightNote={`Due ${formatDate(invoice.dueDate)}`}
                status={invoice.status}
                urgent={invoice.status === 'overdue'}
              />
            ))
          )}
        </Card>
      </MotionBlock>
    </Screen>
  );
}
