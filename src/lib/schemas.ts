import { z } from 'zod';

const optionalTrimmed = z.string().trim().optional().transform((value) => value ?? '');

const numberField = (minValue = 0, maxValue?: number) =>
  z.preprocess(
    (value) => Number(value),
    z.number().finite().min(minValue).max(maxValue ?? Number.MAX_SAFE_INTEGER),
  );

export const businessProfileSchema = z.object({
  legalName: z.string().trim().min(2),
  tradeName: optionalTrimmed,
  gstin: z.string().trim().length(15),
  phone: z.string().trim().min(10),
  email: z.string().trim().email(),
  address: z.string().trim().min(10),
  state: z.string().trim().min(2),
  pincode: z.string().trim().length(6),
  invoicePrefix: z.string().trim().min(2).max(8),
  defaultPaymentTermsDays: numberField(0, 90),
  bankAccountName: z.string().trim().min(2),
  bankName: z.string().trim().min(2),
  bankAccountNumber: z.string().trim().min(6),
  bankIfsc: z.string().trim().min(6),
  upiId: optionalTrimmed,
  logoUri: optionalTrimmed,
  signatureUri: optionalTrimmed,
});

export const customerSchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().min(10),
  email: optionalTrimmed.refine((value) => !value || z.string().email().safeParse(value).success, {
    message: 'Enter a valid email address',
  }),
  billingAddress: z.string().trim().min(8),
  state: z.string().trim().min(2),
  gstin: optionalTrimmed.refine((value) => !value || value.length === 15, {
    message: 'GSTIN should be 15 characters',
  }),
});

export const invoiceLineItemSchema = z.object({
  description: z.string().trim().min(2),
  hsnSac: z.string().trim().min(2),
  quantity: numberField(0.01),
  unit: z.string().trim().min(1),
  rate: numberField(0),
  discount: z.preprocess((value) => Number(value || 0), z.number().finite().min(0)),
  gstRate: z.preprocess((value) => Number(value), z.union([
    z.literal(0),
    z.literal(5),
    z.literal(12),
    z.literal(18),
    z.literal(28),
  ])),
});

export const invoiceComposerSchema = z.object({
  customerId: optionalTrimmed,
  customerMode: z.enum(['existing', 'new']),
  customer: customerSchema.partial(),
  issueDate: z.string().trim().min(4),
  dueDate: z.string().trim().min(4),
  placeOfSupply: z.string().trim().min(2),
  notes: optionalTrimmed,
  items: z.array(invoiceLineItemSchema).min(1),
}).superRefine((value, context) => {
  if (value.customerMode === 'existing' && !value.customerId) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['customerId'],
      message: 'Choose an existing customer',
    });
  }

  if (value.customerMode === 'new') {
    const result = customerSchema.safeParse(value.customer);
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        context.addIssue({
          ...issue,
          path: ['customer', ...(issue.path || [])],
        });
      });
    }
  }
});

export const paymentSchema = z.object({
  date: z.string().trim().min(4),
  amount: numberField(0.01),
  mode: z.string().trim().min(2),
  referenceNote: optionalTrimmed,
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
});

export const signUpSchema = loginSchema.extend({
  confirmPassword: z.string().min(8),
}).refine((value) => value.password === value.confirmPassword, {
  message: 'Passwords should match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});
