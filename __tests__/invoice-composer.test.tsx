import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { InvoiceComposer } from '@/src/features/invoices/InvoiceComposer';
import type { BusinessProfile, Customer } from '@/src/types/invoice';

const businessProfile: BusinessProfile = {
  id: 'biz_1',
  userId: 'user_1',
  legalName: 'Acme Studio',
  tradeName: 'Acme',
  gstin: '29ABCDE1234F2Z5',
  phone: '9876543210',
  email: 'owner@example.com',
  address: '12 Residency Road',
  state: 'Karnataka',
  pincode: '560001',
  invoicePrefix: 'INV',
  defaultPaymentTermsDays: 7,
  bankAccountName: 'Acme Studio',
  bankName: 'ICICI Bank',
  bankAccountNumber: '1234567890',
  bankIfsc: 'ICIC0001234',
  upiId: 'acme@upi',
  logoUri: null,
  signatureUri: null,
  createdAt: '2026-03-18T00:00:00.000Z',
  updatedAt: '2026-03-18T00:00:00.000Z',
};

const customers: Customer[] = [
  {
    id: 'cus_1',
    userId: 'user_1',
    name: 'Northwind',
    phone: '9999999999',
    email: 'finance@northwind.test',
    billingAddress: '42 MG Road',
    state: 'Karnataka',
    gstin: '29ABCDE1234F1Z1',
    createdAt: '2026-03-18T00:00:00.000Z',
    updatedAt: '2026-03-18T00:00:00.000Z',
  },
];

describe('InvoiceComposer', () => {
  it('walks through customer, items, and review before submit', async () => {
    const onSubmitInvoice = jest.fn();
    const screen = render(
      <InvoiceComposer
        businessProfile={businessProfile}
        customers={customers}
        onSubmitInvoice={onSubmitInvoice}
      />,
    );

    fireEvent.press(screen.getByLabelText('Existing customer'));
    fireEvent.press(screen.getByLabelText('Northwind · Karnataka'));
    fireEvent.press(screen.getByLabelText('Next'));

    await waitFor(() => expect(screen.getByLabelText('Description')).toBeTruthy());
    fireEvent.changeText(screen.getByLabelText('Description'), 'Design sprint');
    fireEvent.changeText(screen.getByLabelText('HSN/SAC'), '9983');
    fireEvent.changeText(screen.getByLabelText('Qty'), '1');
    fireEvent.changeText(screen.getByLabelText('Unit'), 'job');
    fireEvent.changeText(screen.getByLabelText('Rate'), '1000');
    fireEvent.press(screen.getByLabelText('Next'));

    await waitFor(() => expect(screen.getByText('Grand total: ₹1,180.00')).toBeTruthy());
    fireEvent.press(screen.getByLabelText('Generate PDF & share'));

    await waitFor(() => {
      expect(onSubmitInvoice).toHaveBeenCalledWith(
        expect.objectContaining({
          customerMode: 'existing',
          customerId: 'cus_1',
          items: [
            expect.objectContaining({
              description: 'Design sprint',
              hsnSac: '9983',
            }),
          ],
        }),
      );
    });
  });
});
