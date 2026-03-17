import type {
  GSTBreakdown,
  Invoice,
  InvoiceLineItem,
  InvoiceLineItemInput,
  PaymentRecord,
  PaymentStatus,
} from '@/src/types/invoice';
import { roundCurrency } from '@/src/lib/utils';

function normalizeState(value: string) {
  return value.trim().toLowerCase();
}

export function getFinancialYearLabel(date: string) {
  const value = new Date(date);
  const year = value.getFullYear();
  const month = value.getMonth();
  const startYear = month >= 3 ? year : year - 1;
  const endYear = (startYear + 1).toString().slice(-2);
  return `FY${startYear.toString().slice(-2)}-${endYear}`;
}

export function buildInvoiceNumber(prefix: string, date: string, sequenceNumber: number) {
  const safePrefix = prefix.trim().toUpperCase();
  return `${safePrefix}/${getFinancialYearLabel(date)}/${sequenceNumber.toString().padStart(4, '0')}`;
}

export function calculateLineItem(item: InvoiceLineItemInput): Omit<InvoiceLineItem, 'id' | 'invoiceId'> {
  const quantity = Number(item.quantity) || 0;
  const rate = Number(item.rate) || 0;
  const discount = Number(item.discount) || 0;
  const gross = quantity * rate;
  const taxableAmount = roundCurrency(Math.max(gross - discount, 0));
  const taxAmount = roundCurrency((taxableAmount * item.gstRate) / 100);
  const totalAmount = roundCurrency(taxableAmount + taxAmount);

  return {
    ...item,
    quantity,
    rate,
    discount,
    taxableAmount,
    taxAmount,
    totalAmount,
  };
}

export function calculateGSTBreakdown(
  sellerState: string,
  placeOfSupply: string,
  items: InvoiceLineItemInput[],
): GSTBreakdown {
  const computedItems = items.map(calculateLineItem);
  const taxableAmount = roundCurrency(
    computedItems.reduce((sum, item) => sum + item.taxableAmount, 0),
  );
  const totalTax = roundCurrency(computedItems.reduce((sum, item) => sum + item.taxAmount, 0));
  const isInterState = normalizeState(sellerState) !== normalizeState(placeOfSupply);
  const igst = isInterState ? totalTax : 0;
  const cgst = isInterState ? 0 : roundCurrency(totalTax / 2);
  const sgst = isInterState ? 0 : roundCurrency(totalTax / 2);
  const total = roundCurrency(taxableAmount + totalTax);

  return {
    taxableAmount,
    cgst,
    sgst,
    igst,
    totalTax,
    total,
    isInterState,
  };
}

export function calculateInvoiceTotals(sellerState: string, placeOfSupply: string, items: InvoiceLineItemInput[]) {
  const computedItems = items.map(calculateLineItem);
  const subtotal = roundCurrency(
    computedItems.reduce((sum, item) => sum + item.quantity * item.rate, 0),
  );
  const discountTotal = roundCurrency(
    computedItems.reduce((sum, item) => sum + (item.discount || 0), 0),
  );
  const gst = calculateGSTBreakdown(sellerState, placeOfSupply, items);

  return {
    items: computedItems,
    subtotal,
    discountTotal,
    taxableAmount: gst.taxableAmount,
    gst,
    total: gst.total,
  };
}

export function derivePaymentStatus(args: {
  issueDate: string;
  dueDate: string;
  total: number;
  payments: Pick<PaymentRecord, 'amount'>[];
  draft?: boolean;
}): PaymentStatus {
  if (args.draft) {
    return 'draft';
  }

  const totalPaid = roundCurrency(args.payments.reduce((sum, payment) => sum + payment.amount, 0));
  if (totalPaid >= args.total) {
    return 'paid';
  }
  if (totalPaid > 0) {
    return 'partial';
  }
  if (new Date(args.dueDate).getTime() < Date.now()) {
    return 'overdue';
  }
  return 'issued';
}

function twoDigitWords(value: number): string {
  const belowTwenty = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (value < 20) return belowTwenty[value];
  const ten = Math.floor(value / 10);
  const remainder = value % 10;
  return remainder ? `${tens[ten]} ${belowTwenty[remainder]}` : tens[ten];
}

function numberToIndianWords(value: number): string {
  if (value === 0) {
    return 'zero';
  }

  const parts: string[] = [];
  const crore = Math.floor(value / 10000000);
  const lakh = Math.floor((value % 10000000) / 100000);
  const thousand = Math.floor((value % 100000) / 1000);
  const hundred = Math.floor((value % 1000) / 100);
  const remainder = value % 100;

  if (crore) parts.push(`${numberToIndianWords(crore)} crore`);
  if (lakh) parts.push(`${numberToIndianWords(lakh)} lakh`);
  if (thousand) parts.push(`${numberToIndianWords(thousand)} thousand`);
  if (hundred) parts.push(`${twoDigitWords(hundred)} hundred`);
  if (remainder) parts.push(twoDigitWords(remainder));

  return parts.join(' ').trim();
}

export function amountToWordsInr(amount: number) {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  const rupeeWords = `${numberToIndianWords(rupees)} rupees`;
  const paiseWords = paise ? ` and ${numberToIndianWords(paise)} paise` : '';
  return `${rupeeWords}${paiseWords} only`;
}

export function calculateOutstanding(invoice: Pick<Invoice, 'total'>, payments: Pick<PaymentRecord, 'amount'>[]) {
  return roundCurrency(invoice.total - payments.reduce((sum, payment) => sum + payment.amount, 0));
}
