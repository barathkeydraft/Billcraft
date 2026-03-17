import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { LoadingState } from '@/src/components/ui';
import { listCustomers, upsertCustomer, createInvoiceRecord, saveCatalogItem } from '@/src/db/repository';
import { InvoiceComposer } from '@/src/features/invoices/InvoiceComposer';
import { shareInvoicePdf } from '@/src/lib/pdf';
import { useAppStore } from '@/src/store/app-store';
import { useAuthStore } from '@/src/store/auth-store';
import type { Customer } from '@/src/types/invoice';

export default function NewInvoiceScreen() {
  const { customerId } = useLocalSearchParams<{ customerId?: string }>();
  const user = useAuthStore((state) => state.user);
  const businessProfile = useAppStore((state) => state.businessProfile);
  const dataVersion = useAppStore((state) => state.dataVersion);
  const notifyDataChanged = useAppStore((state) => state.notifyDataChanged);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setCustomers(listCustomers(user.id));
    }, [user, dataVersion]),
  );

  if (!user || !businessProfile) {
    return <LoadingState label="Loading business setup…" />;
  }

  return (
    <InvoiceComposer
      businessProfile={businessProfile}
      customers={customers}
      initialCustomerId={typeof customerId === 'string' ? customerId : undefined}
      onSubmitInvoice={async (values) => {
        let customer: Customer;
        if (values.customerMode === 'existing' && values.customerId) {
          const found = customers.find((item) => item.id === values.customerId);
          if (!found) {
            throw new Error('Selected customer could not be found.');
          }
          customer = found;
        } else if (values.customer) {
          customer = upsertCustomer(user.id, {
            ...values.customer,
            email: values.customer.email || null,
            gstin: values.customer.gstin || null,
          });
        } else {
          throw new Error('Customer details are required.');
        }

        values.items.forEach((item) => {
          if (item.description.trim()) {
            saveCatalogItem(user.id, item);
          }
        });

        const invoice = createInvoiceRecord({
          userId: user.id,
          businessProfile,
          customer,
          issueDate: `${values.issueDate}T00:00:00.000Z`,
          dueDate: `${values.dueDate}T00:00:00.000Z`,
          placeOfSupply: values.placeOfSupply,
          notes: values.notes || null,
          items: values.items,
        });

        if (!invoice) {
          throw new Error('Invoice could not be created.');
        }

        try {
          await shareInvoicePdf(invoice);
        } catch (error) {
          Alert.alert('Shared later', error instanceof Error ? error.message : 'Invoice was created but sharing did not complete.');
        }

        notifyDataChanged();
        return {
          invoiceId: invoice.id,
          customerId: customer.id,
          invoiceNumber: invoice.invoiceNumber,
          customerName: customer.name,
          total: invoice.total,
          shareAgain: async () => {
            await shareInvoicePdf(invoice);
          },
        };
      }}
    />
  );
}
