export type PaymentStatus = 'draft' | 'issued' | 'partial' | 'paid' | 'overdue';

export type GSTRate = 0 | 5 | 12 | 18 | 28;

export type GSTBreakdown = {
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  total: number;
  isInterState: boolean;
};

export type BusinessProfile = {
  id: string;
  userId: string;
  legalName: string;
  tradeName?: string | null;
  gstin: string;
  phone: string;
  email: string;
  address: string;
  state: string;
  pincode: string;
  invoicePrefix: string;
  defaultPaymentTermsDays: number;
  bankAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  upiId?: string | null;
  logoUri?: string | null;
  signatureUri?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Customer = {
  id: string;
  userId: string;
  name: string;
  phone: string;
  email?: string | null;
  billingAddress: string;
  state: string;
  gstin?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CatalogItem = {
  id: string;
  userId: string;
  description: string;
  hsnSac: string;
  unit: string;
  rate: number;
  gstRate: GSTRate;
  createdAt: string;
  updatedAt: string;
};

export type InvoiceLineItemInput = {
  description: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  discount?: number;
  gstRate: GSTRate;
};

export type InvoiceLineItem = InvoiceLineItemInput & {
  id: string;
  invoiceId: string;
  taxableAmount: number;
  taxAmount: number;
  totalAmount: number;
};

export type PaymentRecord = {
  id: string;
  invoiceId: string;
  userId: string;
  date: string;
  amount: number;
  mode: string;
  referenceNote?: string | null;
  createdAt: string;
};

export type Invoice = {
  id: string;
  userId: string;
  customerId: string;
  invoiceNumber: string;
  sequenceNumber: number;
  financialYearLabel: string;
  issueDate: string;
  dueDate: string;
  placeOfSupply: string;
  notes?: string | null;
  status: PaymentStatus;
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  gstTotal: number;
  total: number;
  totalPaid: number;
  balanceDue: number;
  isInterState: boolean;
  paymentTermsDays: number;
  businessLegalName: string;
  businessTradeName?: string | null;
  businessGstin: string;
  businessPhone: string;
  businessEmail: string;
  businessAddress: string;
  businessState: string;
  businessPincode: string;
  bankAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  upiId?: string | null;
  logoUri?: string | null;
  signatureUri?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  customerAddress: string;
  customerState: string;
  customerGstin?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InvoiceDetail = Invoice & {
  items: InvoiceLineItem[];
  payments: PaymentRecord[];
};

export type DashboardSummary = {
  issuedThisMonth: number;
  collectedThisMonth: number;
  outstanding: number;
  recentInvoices: Invoice[];
};
