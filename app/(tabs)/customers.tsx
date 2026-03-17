import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';

import {
  Button,
  Card,
  CustomerVaultCard,
  EmptyState,
  MotionBlock,
  QuickActionRow,
  Screen,
  SectionHeader,
  TextField,
} from '@/src/components/ui';
import { getCustomerInvoiceSummary, listCustomers } from '@/src/db/repository';
import { colors } from '@/src/theme/tokens';
import type { Customer } from '@/src/types/invoice';
import { formatCurrency } from '@/src/lib/utils';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';

export default function CustomersScreen() {
  const user = useAuthStore((state) => state.user);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setCustomers(listCustomers(user.id, query));
    }, [user, query, dataVersion]),
  );

  if (!user) {
    return null;
  }

  return (
    <Screen>
      <MotionBlock variant="screen">
        <SectionHeader
          eyebrow="Buyer vault"
          title="Every customer with context attached"
          subtitle="Keep buyer identity, GST status, open exposure, and invoice history close enough to act on instantly."
        />
      </MotionBlock>
      <MotionBlock index={1}>
        <Card>
          <Text style={{ color: colors.inkPrimary, fontSize: 18, fontWeight: '900' }}>
            Search buyers
          </Text>
          <Text style={{ color: colors.inkMuted }}>
            Keep the vault focused on the customer you need instead of scrolling through every saved buyer.
          </Text>
          <TextField label="Search customers" value={query} onChangeText={setQuery} placeholder="Name or GSTIN" />
        </Card>
      </MotionBlock>
      <MotionBlock index={2}>
        <QuickActionRow
          actions={[
            { label: 'New customer', icon: 'user-plus', tone: 'lime', onPress: () => router.push('/customers/new') },
            { label: 'New invoice', icon: 'file-plus', tone: 'dark', onPress: () => router.push('/invoices/new') },
            { label: 'Invoices', icon: 'archive', tone: 'teal', onPress: () => router.push('/(tabs)/invoices') },
          ]}
        />
      </MotionBlock>
      {customers.length === 0 ? (
        <EmptyState
          title="No customers yet"
          description="Add one manually or save them while creating an invoice."
          action={<Button label="Add customer" fullWidth={false} onPress={() => router.push('/customers/new')} />}
        />
      ) : (
        customers.map((customer, index) => {
          const summary = getCustomerInvoiceSummary(user.id, customer.id);
          return (
            <MotionBlock key={customer.id} index={index + 3}>
              <CustomerVaultCard
                name={customer.name}
                state={customer.state}
                gstin={customer.gstin}
                outstanding={formatCurrency(summary.outstanding)}
                countLabel={String(summary.count)}
                onPress={() => router.push(`/customers/${customer.id}`)}
                onQuickInvoice={() => router.push(`/invoices/new?customerId=${customer.id}`)}
              />
            </MotionBlock>
          );
        })
      )}
      <Card>
        <Text style={{ color: colors.inkMuted, fontSize: 13 }}>
          Buyers with missing GSTINs stay visible, but the vault keeps registration status obvious before you issue the invoice.
        </Text>
      </Card>
    </Screen>
  );
}
