import { amountToWordsInr } from '@/src/lib/invoice';
import { formatCurrency, formatDate } from '@/src/lib/utils';
import type { InvoiceDetail } from '@/src/types/invoice';

export function buildInvoiceHtml(invoice: InvoiceDetail) {
  const taxRows = [
    ['Taxable amount', formatCurrency(invoice.taxableAmount)],
    ['CGST', formatCurrency(invoice.cgstTotal)],
    ['SGST', formatCurrency(invoice.sgstTotal)],
    ['IGST', formatCurrency(invoice.igstTotal)],
    ['Grand total', formatCurrency(invoice.total)],
  ];

  return `
    <html>
      <head>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            padding: 24px;
            color: #1f2933;
          }
          .header, .meta, .parties {
            display: flex;
            justify-content: space-between;
            gap: 24px;
          }
          .panel {
            border: 1px solid #e4d7c6;
            border-radius: 18px;
            padding: 16px;
            margin-bottom: 16px;
            background: #fffdf8;
          }
          h1, h2, h3, p {
            margin: 0 0 8px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            border-bottom: 1px solid #e4d7c6;
            text-align: left;
            padding: 12px 8px;
            font-size: 12px;
          }
          .totals td {
            border: none;
            padding: 6px 0;
          }
          .muted {
            color: #5f6c76;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="panel header">
          <div>
            <h1>${invoice.businessTradeName || invoice.businessLegalName}</h1>
            <p>${invoice.businessLegalName}</p>
            <p>${invoice.businessAddress}</p>
            <p>${invoice.businessState} - ${invoice.businessPincode}</p>
            <p>GSTIN: ${invoice.businessGstin}</p>
            <p>${invoice.businessPhone} | ${invoice.businessEmail}</p>
          </div>
          <div>
            <h2>GST Tax Invoice</h2>
            <p>Invoice No: ${invoice.invoiceNumber}</p>
            <p>Invoice Date: ${formatDate(invoice.issueDate)}</p>
            <p>Due Date: ${formatDate(invoice.dueDate)}</p>
            <p>Place of Supply: ${invoice.placeOfSupply}</p>
            <p>Status: ${invoice.status.toUpperCase()}</p>
          </div>
        </div>

        <div class="panel parties">
          <div>
            <h3>Bill To</h3>
            <p>${invoice.customerName}</p>
            <p>${invoice.customerAddress}</p>
            <p>${invoice.customerState}</p>
            <p>${invoice.customerPhone}</p>
            ${invoice.customerEmail ? `<p>${invoice.customerEmail}</p>` : ''}
            ${invoice.customerGstin ? `<p>GSTIN: ${invoice.customerGstin}</p>` : ''}
          </div>
          <div>
            <h3>Payment Details</h3>
            <p>${invoice.bankAccountName}</p>
            <p>${invoice.bankName}</p>
            <p>A/C: ${invoice.bankAccountNumber}</p>
            <p>IFSC: ${invoice.bankIfsc}</p>
            ${invoice.upiId ? `<p>UPI: ${invoice.upiId}</p>` : ''}
          </div>
        </div>

        <div class="panel">
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>HSN/SAC</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Discount</th>
                <th>GST</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${invoice.items
                .map(
                  (item) => `
                    <tr>
                      <td>${item.description}</td>
                      <td>${item.hsnSac}</td>
                      <td>${item.quantity} ${item.unit}</td>
                      <td>${formatCurrency(item.rate)}</td>
                      <td>${formatCurrency(item.discount || 0)}</td>
                      <td>${item.gstRate}%</td>
                      <td>${formatCurrency(item.totalAmount)}</td>
                    </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <div class="panel meta">
          <div>
            <h3>Tax Summary</h3>
            <table class="totals">
              ${taxRows
                .map(
                  ([label, value]) => `
                    <tr>
                      <td>${label}</td>
                      <td style="text-align:right">${value}</td>
                    </tr>`,
                )
                .join('')}
            </table>
            <p><strong>Amount in words:</strong> ${amountToWordsInr(invoice.total)}</p>
          </div>
          <div>
            <h3>Notes</h3>
            <p>${invoice.notes || 'Thank you for your business.'}</p>
            <p class="muted">Balance due: ${formatCurrency(invoice.balanceDue)}</p>
            <p class="muted">Payments recorded: ${invoice.payments.length}</p>
          </div>
        </div>
      </body>
    </html>
  `;
}
