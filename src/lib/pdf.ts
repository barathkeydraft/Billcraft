import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { buildInvoiceHtml } from '@/src/lib/invoice-html';
import type { InvoiceDetail } from '@/src/types/invoice';

export async function generateInvoicePdf(invoice: InvoiceDetail) {
  const html = buildInvoiceHtml(invoice);
  return Print.printToFileAsync({ html });
}

export async function shareInvoicePdf(invoice: InvoiceDetail) {
  const file = await generateInvoicePdf(invoice);
  const shareAvailable = await Sharing.isAvailableAsync();
  if (shareAvailable) {
    await Sharing.shareAsync(file.uri, {
      UTI: '.pdf',
      mimeType: 'application/pdf',
    });
  }
  return file.uri;
}
