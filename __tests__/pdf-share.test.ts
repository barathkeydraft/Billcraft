import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { shareInvoicePdf } from '@/src/lib/pdf';
import type { InvoiceDetail } from '@/src/types/invoice';

jest.mock('expo-print', () => ({
  printToFileAsync: jest.fn(async () => ({ uri: 'file:///invoice.pdf' })),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

const invoice: InvoiceDetail = {
  id: 'inv_1',
  userId: 'user_1',
  customerId: 'cus_1',
  invoiceNumber: 'INV/FY25-26/0001',
  sequenceNumber: 1,
  financialYearLabel: 'FY25-26',
  issueDate: '2026-03-18T00:00:00.000Z',
  dueDate: '2026-03-25T00:00:00.000Z',
  placeOfSupply: 'Karnataka',
  notes: 'Thanks',
  status: 'issued',
  subtotal: 1000,
  discountTotal: 0,
  taxableAmount: 1000,
  cgstTotal: 90,
  sgstTotal: 90,
  igstTotal: 0,
  gstTotal: 180,
  total: 1180,
  totalPaid: 0,
  balanceDue: 1180,
  isInterState: false,
  paymentTermsDays: 7,
  businessLegalName: 'Acme Studio',
  businessTradeName: 'Acme',
  businessGstin: '29ABCDE1234F2Z5',
  businessPhone: '9876543210',
  businessEmail: 'owner@example.com',
  businessAddress: '12 Residency Road',
  businessState: 'Karnataka',
  businessPincode: '560001',
  bankAccountName: 'Acme Studio',
  bankName: 'ICICI Bank',
  bankAccountNumber: '1234567890',
  bankIfsc: 'ICIC0001234',
  upiId: 'acme@upi',
  logoUri: null,
  signatureUri: null,
  customerName: 'Northwind',
  customerPhone: '9999999999',
  customerEmail: 'finance@northwind.test',
  customerAddress: '42 MG Road',
  customerState: 'Karnataka',
  customerGstin: '29ABCDE1234F1Z1',
  createdAt: '2026-03-18T00:00:00.000Z',
  updatedAt: '2026-03-18T00:00:00.000Z',
  items: [
    {
      id: 'item_1',
      invoiceId: 'inv_1',
      description: 'Design sprint',
      hsnSac: '9983',
      quantity: 1,
      unit: 'job',
      rate: 1000,
      discount: 0,
      gstRate: 18,
      taxableAmount: 1000,
      taxAmount: 180,
      totalAmount: 1180,
    },
  ],
  payments: [],
};

describe('shareInvoicePdf', () => {
  it('generates and shares a PDF file', async () => {
    const uri = await shareInvoicePdf(invoice);

    expect(uri).toBe('file:///invoice.pdf');
    expect(Print.printToFileAsync).toHaveBeenCalled();
    expect(Sharing.shareAsync).toHaveBeenCalledWith('file:///invoice.pdf', expect.any(Object));
  });
});
