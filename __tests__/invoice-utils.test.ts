import {
  amountToWordsInr,
  buildInvoiceNumber,
  calculateInvoiceTotals,
  calculateOutstanding,
  derivePaymentStatus,
  getFinancialYearLabel,
} from '@/src/lib/invoice';

describe('invoice utilities', () => {
  it('splits GST into CGST and SGST for intra-state invoices', () => {
    const totals = calculateInvoiceTotals('Karnataka', 'Karnataka', [
      { description: 'Design', hsnSac: '9983', quantity: 1, unit: 'job', rate: 1000, gstRate: 18 },
    ]);

    expect(totals.gst.cgst).toBe(90);
    expect(totals.gst.sgst).toBe(90);
    expect(totals.gst.igst).toBe(0);
    expect(totals.total).toBe(1180);
  });

  it('uses IGST for inter-state invoices', () => {
    const totals = calculateInvoiceTotals('Karnataka', 'Maharashtra', [
      { description: 'Strategy', hsnSac: '9983', quantity: 2, unit: 'job', rate: 1500, gstRate: 18 },
    ]);

    expect(totals.gst.igst).toBe(540);
    expect(totals.gst.cgst).toBe(0);
    expect(totals.gst.sgst).toBe(0);
  });

  it('builds financial-year invoice numbers', () => {
    expect(getFinancialYearLabel('2026-03-31T00:00:00.000Z')).toBe('FY25-26');
    expect(getFinancialYearLabel('2026-04-01T00:00:00.000Z')).toBe('FY26-27');
    expect(buildInvoiceNumber('inv', '2026-04-02T00:00:00.000Z', 7)).toBe('INV/FY26-27/0007');
  });

  it('derives payment status from paid amount and due date', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-03-20T00:00:00.000Z'));

    expect(
      derivePaymentStatus({
        issueDate: '2026-03-01T00:00:00.000Z',
        dueDate: '2026-03-10T00:00:00.000Z',
        total: 1000,
        payments: [],
      }),
    ).toBe('overdue');

    expect(
      derivePaymentStatus({
        issueDate: '2026-03-01T00:00:00.000Z',
        dueDate: '2026-03-30T00:00:00.000Z',
        total: 1000,
        payments: [{ amount: 300 }],
      }),
    ).toBe('partial');

    expect(
      derivePaymentStatus({
        issueDate: '2026-03-01T00:00:00.000Z',
        dueDate: '2026-03-30T00:00:00.000Z',
        total: 1000,
        payments: [{ amount: 1000 }],
      }),
    ).toBe('paid');

    jest.useRealTimers();
  });

  it('formats amount in words for INR', () => {
    expect(amountToWordsInr(1520.5)).toBe('one thousand five hundred twenty rupees and fifty paise only');
  });

  it('computes outstanding balance from payments', () => {
    expect(calculateOutstanding({ total: 2000 }, [{ amount: 750 }, { amount: 250 }])).toBe(1000);
  });
});
