import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Text } from 'react-native';

import {
  BottomActionBar,
  Button,
  Card,
  EmptyState,
  LedgerRow,
  MotionBlock,
  Screen,
  SegmentedControl,
  SectionHeader,
  TextField,
} from '@/src/components/ui';
import { getInvoiceStatusCounts, listInvoices } from '@/src/db/repository';
import { formatCurrency, formatDate } from '@/src/lib/utils';
import { colors } from '@/src/theme/tokens';
import type { Invoice, PaymentStatus } from '@/src/types/invoice';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

const filters: Array<'all' | PaymentStatus> = ['all', 'draft', 'issued', 'partial', 'paid', 'overdue'];

export default function InvoicesScreen() {
  const user = useAuthStore((state) => state.user);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | PaymentStatus>('all');
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setInvoices(listInvoices(user.id));
    }, [user, dataVersion]),
  );

  const counts = useMemo(() => (user ? getInvoiceStatusCounts(user.id) : null), [user, invoices]);
  const filteredInvoices = invoices.filter((invoice) => {
    const matchesFilter = selectedFilter === 'all' ? true : invoice.status === selectedFilter;
    const searchTarget = `${invoice.invoiceNumber} ${invoice.customerName}`.toLowerCase();
    return matchesFilter && searchTarget.includes(query.trim().toLowerCase());
  });

  if (!user) {
    return null;
  }

  return (
    <Screen>
      <MotionBlock variant="screen">
        <SectionHeader
          eyebrow="Invoice ledger"
          title="Every invoice, ready to chase or share"
          subtitle="Search quickly, filter by payment state, and scan overdue items without diving into each record."
        />
      </MotionBlock>
      <MotionBlock index={1}>
        <Card>
          <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
            Search and filter
          </Text>
          <Text style={{ color: colors.inkMuted }}>
            The filter row now scrolls horizontally so each state stays readable on a phone instead of shrinking into noise.
          </Text>
          <TextField
            label="Search"
            value={query}
            onChangeText={setQuery}
            placeholder="Invoice number or customer"
          />
          <SegmentedControl
            value={selectedFilter}
            onChange={setSelectedFilter}
            options={filters.map((filter) => ({
              value: filter,
              label: `${filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}${counts ? ` ${counts[filter]}` : ''}`,
            }))}
          />
        </Card>
      </MotionBlock>
      {filteredInvoices.length === 0 ? (
        <EmptyState
          title="No invoices match yet"
          description="Create your first invoice or adjust the search and status filter."
          action={<Button label="Issue new invoice" fullWidth={false} onPress={() => router.push('/invoices/new')} />}
        />
      ) : (
        filteredInvoices.map((invoice, index) => (
          <MotionBlock key={invoice.id} index={index + 2}>
            <LedgerRow
              onPress={() => router.push(`/invoices/${invoice.id}`)}
              mono={invoice.invoiceNumber}
              title={invoice.customerName}
              subtitle={`${formatDate(invoice.issueDate)} · ${invoice.isInterState ? 'IGST' : 'CGST + SGST'}`}
              amount={formatCurrency(invoice.total)}
              rightNote={`Due ${formatDate(invoice.dueDate)}`}
              status={invoice.status}
              urgent={invoice.status === 'overdue'}
            />
          </MotionBlock>
        ))
      )}
      <BottomActionBar>
        <Text style={{ color: colors.inkMuted, fontSize: 13 }}>
          Ledger rows keep the money column aligned while the filter bar stays thumb-friendly.
        </Text>
        <Button label="Issue new invoice" fullWidth={false} onPress={() => router.push('/invoices/new')} />
      </BottomActionBar>
    </Screen>
  );
}
