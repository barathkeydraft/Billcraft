import { and, desc, eq, like, max } from 'drizzle-orm';

import { db } from '@/src/db/client';
import {
  businessProfiles,
  catalogItems,
  customers,
  invoiceItems,
  invoices,
  payments,
} from '@/src/db/schema';
import {
  buildInvoiceNumber,
  calculateInvoiceTotals,
  derivePaymentStatus,
  getFinancialYearLabel,
} from '@/src/lib/invoice';
import { addDays, createId, getMonthKey, roundCurrency } from '@/src/lib/utils';
import type {
  BusinessProfile,
  Customer,
  DashboardSummary,
  Invoice,
  InvoiceDetail,
  InvoiceLineItemInput,
  PaymentRecord,
  PaymentStatus,
} from '@/src/types/invoice';

export function getBusinessProfile(userId: string) {
  return db.select().from(businessProfiles).where(eq(businessProfiles.userId, userId)).get() as
    | BusinessProfile
    | undefined;
}

export function upsertBusinessProfile(
  userId: string,
  input: Omit<
    BusinessProfile,
    'id' | 'userId' | 'createdAt' | 'updatedAt'
  > & { id?: string },
) {
  const existing = getBusinessProfile(userId);
  const now = new Date().toISOString();
  const record: BusinessProfile = {
    id: existing?.id ?? input.id ?? createId('biz'),
    userId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    ...input,
  };

  db.insert(businessProfiles)
    .values(record)
    .onConflictDoUpdate({
      target: businessProfiles.userId,
      set: {
        legalName: record.legalName,
        tradeName: record.tradeName,
        gstin: record.gstin,
        phone: record.phone,
        email: record.email,
        address: record.address,
        state: record.state,
        pincode: record.pincode,
        invoicePrefix: record.invoicePrefix,
        defaultPaymentTermsDays: record.defaultPaymentTermsDays,
        bankAccountName: record.bankAccountName,
        bankName: record.bankName,
        bankAccountNumber: record.bankAccountNumber,
        bankIfsc: record.bankIfsc,
        upiId: record.upiId,
        logoUri: record.logoUri,
        signatureUri: record.signatureUri,
        updatedAt: now,
      },
    })
    .run();

  return record;
}

export function listCustomers(userId: string, query = '') {
  if (!query.trim()) {
    return db
      .select()
      .from(customers)
      .where(eq(customers.userId, userId))
      .orderBy(desc(customers.updatedAt))
      .all() as Customer[];
  }

  return db
    .select()
    .from(customers)
    .where(and(eq(customers.userId, userId), like(customers.name, `%${query.trim()}%`)))
    .orderBy(desc(customers.updatedAt))
    .all() as Customer[];
}

export function getCustomer(userId: string, customerId: string) {
  return db
    .select()
    .from(customers)
    .where(and(eq(customers.userId, userId), eq(customers.id, customerId)))
    .get() as Customer | undefined;
}

export function upsertCustomer(
  userId: string,
  input: Omit<Customer, 'id' | 'userId' | 'createdAt' | 'updatedAt'> & { id?: string },
) {
  const existing = input.id ? getCustomer(userId, input.id) : undefined;
  const now = new Date().toISOString();
  const record: Customer = {
    id: existing?.id ?? input.id ?? createId('cus'),
    userId,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    ...input,
  };

  db.insert(customers)
    .values(record)
    .onConflictDoUpdate({
      target: customers.id,
      set: {
        name: record.name,
        phone: record.phone,
        email: record.email,
        billingAddress: record.billingAddress,
        state: record.state,
        gstin: record.gstin,
        updatedAt: now,
      },
    })
    .run();

  return record;
}

export function saveCatalogItem(userId: string, item: InvoiceLineItemInput) {
  const now = new Date().toISOString();
  db.insert(catalogItems)
    .values({
      id: createId('cat'),
      userId,
      description: item.description,
      hsnSac: item.hsnSac,
      unit: item.unit,
      rate: item.rate,
      gstRate: item.gstRate,
      createdAt: now,
      updatedAt: now,
    })
    .run();
}

export function getNextInvoiceSequence(userId: string, financialYearLabel: string) {
  const result = db
    .select({ maxSequence: max(invoices.sequenceNumber) })
    .from(invoices)
    .where(and(eq(invoices.userId, userId), eq(invoices.financialYearLabel, financialYearLabel)))
    .get() as { maxSequence: number | null } | undefined;

  return (result?.maxSequence ?? 0) + 1;
}

export function listInvoices(userId: string) {
  return db
    .select()
    .from(invoices)
    .where(eq(invoices.userId, userId))
    .orderBy(desc(invoices.issueDate))
    .all() as Invoice[];
}

export function getInvoice(userId: string, invoiceId: string) {
  return db
    .select()
    .from(invoices)
    .where(and(eq(invoices.userId, userId), eq(invoices.id, invoiceId)))
    .get() as Invoice | undefined;
}

export function getInvoiceDetail(userId: string, invoiceId: string): InvoiceDetail | null {
  const invoice = getInvoice(userId, invoiceId);
  if (!invoice) {
    return null;
  }

  const items = db
    .select()
    .from(invoiceItems)
    .where(eq(invoiceItems.invoiceId, invoiceId))
    .all();
  const invoicePayments = db
    .select()
    .from(payments)
    .where(eq(payments.invoiceId, invoiceId))
    .orderBy(desc(payments.date))
    .all() as PaymentRecord[];

  return {
    ...invoice,
    items: items as InvoiceDetail['items'],
    payments: invoicePayments,
  };
}

export function createInvoiceRecord(args: {
  userId: string;
  businessProfile: BusinessProfile;
  customer: Customer;
  issueDate: string;
  dueDate?: string;
  placeOfSupply: string;
  notes?: string | null;
  items: InvoiceLineItemInput[];
}) {
  const now = new Date().toISOString();
  const financialYearLabel = getFinancialYearLabel(args.issueDate);
  const sequenceNumber = getNextInvoiceSequence(args.userId, financialYearLabel);
  const invoiceNumber = buildInvoiceNumber(
    args.businessProfile.invoicePrefix,
    args.issueDate,
    sequenceNumber,
  );
  const dueDate =
    args.dueDate ||
    addDays(args.issueDate, args.businessProfile.defaultPaymentTermsDays);
  const totals = calculateInvoiceTotals(
    args.businessProfile.state,
    args.placeOfSupply,
    args.items,
  );
  const invoiceId = createId('inv');
  const status = derivePaymentStatus({
    issueDate: args.issueDate,
    dueDate,
    total: totals.total,
    payments: [],
  });

  db.transaction((tx: any) => {
    tx.insert(invoices)
      .values({
        id: invoiceId,
        userId: args.userId,
        customerId: args.customer.id,
        invoiceNumber,
        sequenceNumber,
        financialYearLabel,
        issueDate: args.issueDate,
        dueDate,
        placeOfSupply: args.placeOfSupply,
        notes: args.notes || null,
        status,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        taxableAmount: totals.taxableAmount,
        cgstTotal: totals.gst.cgst,
        sgstTotal: totals.gst.sgst,
        igstTotal: totals.gst.igst,
        gstTotal: totals.gst.totalTax,
        total: totals.total,
        totalPaid: 0,
        balanceDue: totals.total,
        isInterState: totals.gst.isInterState,
        paymentTermsDays: args.businessProfile.defaultPaymentTermsDays,
        businessLegalName: args.businessProfile.legalName,
        businessTradeName: args.businessProfile.tradeName || null,
        businessGstin: args.businessProfile.gstin,
        businessPhone: args.businessProfile.phone,
        businessEmail: args.businessProfile.email,
        businessAddress: args.businessProfile.address,
        businessState: args.businessProfile.state,
        businessPincode: args.businessProfile.pincode,
        bankAccountName: args.businessProfile.bankAccountName,
        bankName: args.businessProfile.bankName,
        bankAccountNumber: args.businessProfile.bankAccountNumber,
        bankIfsc: args.businessProfile.bankIfsc,
        upiId: args.businessProfile.upiId || null,
        logoUri: args.businessProfile.logoUri || null,
        signatureUri: args.businessProfile.signatureUri || null,
        customerName: args.customer.name,
        customerPhone: args.customer.phone,
        customerEmail: args.customer.email || null,
        customerAddress: args.customer.billingAddress,
        customerState: args.customer.state,
        customerGstin: args.customer.gstin || null,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    totals.items.forEach((item) => {
      tx.insert(invoiceItems)
        .values({
          id: createId('item'),
          invoiceId,
          description: item.description,
          hsnSac: item.hsnSac,
          quantity: item.quantity,
          unit: item.unit,
          rate: item.rate,
          discount: item.discount || 0,
          gstRate: item.gstRate,
          taxableAmount: item.taxableAmount,
          taxAmount: item.taxAmount,
          totalAmount: item.totalAmount,
        })
        .run();
    });
  });

  return getInvoiceDetail(args.userId, invoiceId);
}

export function addPaymentRecord(
  userId: string,
  invoiceId: string,
  payment: Omit<PaymentRecord, 'id' | 'invoiceId' | 'userId' | 'createdAt'>,
) {
  const invoice = getInvoice(userId, invoiceId);
  if (!invoice) {
    throw new Error('Invoice not found');
  }

  const record: PaymentRecord = {
    id: createId('pay'),
    invoiceId,
    userId,
    createdAt: new Date().toISOString(),
    ...payment,
  };

  db.insert(payments).values(record).run();

  const allPayments = db
    .select()
    .from(payments)
    .where(eq(payments.invoiceId, invoiceId))
    .all() as PaymentRecord[];
  const totalPaid = roundCurrency(allPayments.reduce((sum, item) => sum + item.amount, 0));
  const balanceDue = roundCurrency(invoice.total - totalPaid);
  const status = derivePaymentStatus({
    issueDate: invoice.issueDate,
    dueDate: invoice.dueDate,
    total: invoice.total,
    payments: allPayments,
  });

  db.update(invoices)
    .set({
      totalPaid,
      balanceDue,
      status,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(invoices.id, invoiceId))
    .run();

  return getInvoiceDetail(userId, invoiceId);
}

export function getDashboardSummary(userId: string): DashboardSummary {
  const invoiceList = listInvoices(userId);
  const monthKey = getMonthKey(new Date().toISOString());
  const issuedThisMonth = roundCurrency(
    invoiceList
      .filter((invoice) => getMonthKey(invoice.issueDate) === monthKey)
      .reduce((sum, invoice) => sum + invoice.total, 0),
  );
  const outstanding = roundCurrency(
    invoiceList.reduce((sum, invoice) => sum + invoice.balanceDue, 0),
  );
  const invoicePayments = db
    .select({
      amount: payments.amount,
      date: payments.date,
    })
    .from(payments)
    .where(eq(payments.userId, userId))
    .all() as Array<{ amount: number; date: string }>;
  const collectedThisMonth = roundCurrency(
    invoicePayments
      .filter((payment) => getMonthKey(payment.date) === monthKey)
      .reduce((sum, payment) => sum + payment.amount, 0),
  );

  return {
    issuedThisMonth,
    collectedThisMonth,
    outstanding,
    recentInvoices: invoiceList.slice(0, 5),
  };
}

export function getCustomerInvoiceSummary(userId: string, customerId: string) {
  const customerInvoices = listInvoices(userId).filter((invoice) => invoice.customerId === customerId);
  return {
    count: customerInvoices.length,
    outstanding: roundCurrency(customerInvoices.reduce((sum, invoice) => sum + invoice.balanceDue, 0)),
  };
}

export function getInvoiceStatusCounts(userId: string) {
  const invoiceList = listInvoices(userId);
  return invoiceList.reduce<Record<PaymentStatus | 'all', number>>(
    (acc, invoice) => {
      acc.all += 1;
      acc[invoice.status] += 1;
      return acc;
    },
    { all: 0, draft: 0, issued: 0, partial: 0, paid: 0, overdue: 0 },
  );
}
