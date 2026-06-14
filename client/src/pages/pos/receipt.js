import { getStoredCounterName } from "../../store/useAppStore.js";

export const sampleReceiptBill = {
  invoiceNumber: "POS-2026-000001",
  invoiceDate: new Date().toISOString(),
  paymentStatus: "PAID",
  amountPaid: 245,
  grandTotal: 245,
  subTotal: 220,
  taxAmount: 25,
  discountAmount: 10,
  cashierName: "Admin",
  counterName: "Counter1",
  customer: {
    firstName: "Walk-in",
    lastName: "Customer",
    phone: "+91 98765 43210",
  },
  payments: [{ paymentMethod: "CASH", amountPaid: 245 }],
  items: [
    {
      quantity: 2,
      unitPrice: 80,
      lineTotal: 160,
      calculatedDiscountAmount: 10,
      taxAmount: 15,
      product: {
        name: "Sample Product",
        sku: "SAMPLE-001",
        barcode: "8901234567890",
        taxRate: 18,
      },
    },
    {
      quantity: 1,
      unitPrice: 85,
      lineTotal: 85,
      calculatedDiscountAmount: 0,
      taxAmount: 10,
      product: {
        name: "Another Item",
        sku: "ITEM-002",
        barcode: "8901234567891",
        taxRate: 12,
      },
    },
  ],
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function money(value) {
  return Number(value || 0).toFixed(2);
}

function customerName(customer) {
  if (!customer) return "";
  return [customer.firstName, customer.lastName].filter(Boolean).join(" ");
}

function billTotal(bill) {
  if (bill.grandTotal !== undefined && bill.grandTotal !== null) {
    return Number(bill.grandTotal || 0);
  }

  return (bill.items || []).reduce(
    (sum, item) => sum + Number(item.lineTotal || 0),
    0,
  );
}

function paidAmount(bill) {
  if (bill.amountPaid !== undefined && bill.amountPaid !== null) {
    return Number(bill.amountPaid || 0);
  }

  return (bill.payments || []).reduce(
    (sum, payment) => sum + Number(payment.amountPaid || 0),
    0,
  );
}

function paymentMethod(bill) {
  return (bill.payments || [])
    .map((payment) => payment.paymentMethod)
    .filter(Boolean)
    .join(", ");
}

function pageWidth(settings) {
  const size = settings.billFormat.receiptSize;
  if (size === "58MM") return "58mm";
  if (size === "A4") return "190mm";
  return "80mm";
}

function pageCss(settings, { forPrint } = {}) {
  const width = pageWidth(settings);
  const pageSize = settings.billFormat.receiptSize === "A4" ? "A4" : `${width} auto`;
  const isThermal = settings.billFormat.receiptSize !== "A4";

  return `
    ${forPrint ? `@page { size: ${pageSize}; margin: ${isThermal ? "0" : "8mm"}; }` : ""}
    * { box-sizing: border-box; }
    html, body { width: 100%; min-height: 100%; margin: 0; padding: 0; }
    body { margin: 0; background: ${forPrint ? "#fff" : "transparent"}; font-family: Arial, sans-serif; color: #111827; }
    .receipt { width: ${width}; max-width: 100%; margin: 0 auto; background: #fff; padding: ${settings.billFormat.receiptSize === "A4" ? "18px" : "6mm"}; font-size: ${settings.billFormat.receiptSize === "58MM" ? "11px" : "12px"}; line-height: 1.35; }
    .logo { max-height: 56px; max-width: 120px; object-fit: contain; margin: 0 auto 8px; display: block; }
    .center { text-align: center; }
    .muted { color: #6b7280; }
    .title { font-size: 1.15em; font-weight: 700; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .line { border-top: 1px dashed #9ca3af; margin: 8px 0; }
    .items-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .items-table th { border-bottom: 1px dashed #9ca3af; color: #374151; font-size: 0.88em; font-weight: 700; padding: 0 0 4px; text-align: left; }
    .items-table td { border-bottom: 1px dotted #d1d5db; padding: 4px 0; vertical-align: top; }
    .items-table tbody tr:last-child td { border-bottom: 0; }
    .items-table .name-col { width: 46%; }
    .items-table .qty-col { width: 14%; text-align: right; }
    .items-table .rate-col { width: 19%; text-align: right; }
    .items-table .amount-col { width: 21%; text-align: right; }
    .item-name { display: block; font-weight: 600; overflow-wrap: anywhere; }
    .item-meta { display: block; color: #6b7280; font-size: 0.88em; line-height: 1.25; margin-top: 2px; overflow-wrap: anywhere; }
    .total { font-weight: 700; font-size: 1.08em; }
    .qr { max-width: 92px; max-height: 92px; margin: 8px auto 0; display: block; }
    .receipt-separator { border-top: 1px dashed #d1d5db; margin: 8px 0; }
    .receipt-copy { ${isThermal ? "page-break-inside: avoid;" : "break-after: page; page-break-after: always;"} }
    .receipt-copy:last-child { ${isThermal ? "" : "break-after: auto; page-break-after: auto;"} }
  `;
}

export function renderReceiptHtml(bill, settings, options = {}) {
  const total = billTotal(bill);
  const paid = paidAmount(bill);
  const balance = Math.max(total - paid, 0);
  const change = Math.max(paid - total, 0);
  const format = settings.billFormat;
  const payment = settings.payment;
  const business = settings.businessDetails;
  const footer = settings.footer;
  const customer = customerName(bill.customer);
  const documentLabel = options.documentLabel || "Bill";
  const counterName =
    documentLabel === "Bill"
      ? escapeHtml(bill.counterName || options.counterName || getStoredCounterName())
      : "";

  const itemRows = (bill.items || [])
    .map((item) => {
      const product = item.product || {};
      const quantity = Number(item.quantity || 0);
      const unitPrice = Number(item.unitPrice || 0);
      const lineAmount = item.lineTotal || quantity * unitPrice;
      const details = [
        format.showSku && product.sku ? `SKU: ${escapeHtml(product.sku)}` : "",
        format.showBarcode && product.barcode
          ? `Barcode: ${escapeHtml(product.barcode)}`
          : "",
        format.showHsnCode && product.hsnCode
          ? `HSN: ${escapeHtml(product.hsnCode)}`
          : "",
        format.showDiscount && Number(item.calculatedDiscountAmount || 0) > 0
          ? `Discount: ${money(item.calculatedDiscountAmount)}`
          : "",
        format.showTaxBreakup && Number(item.taxAmount || 0) > 0
          ? `Tax${product.taxRate ? ` ${escapeHtml(product.taxRate)}%` : ""}: ${money(item.taxAmount)}`
          : "",
      ].filter(Boolean);

      return `
        <tr>
          <td>
            <span class="item-name">${escapeHtml(product.name || item.name || "Item")}</span>
            ${details.length > 0 ? `<span class="item-meta">${details.join(" | ")}</span>` : ""}
          </td>
          <td class="qty-col">${escapeHtml(quantity || 0)}</td>
          <td class="rate-col">${money(unitPrice)}</td>
          <td class="amount-col">${money(lineAmount)}</td>
        </tr>
      `;
    })
    .join("");

  return `
    ${options.includeStyle === false ? "" : `<style>${pageCss(settings, options)}</style>`}
    <div class="receipt">
      ${format.showLogo && business.logo ? `<img class="logo" src="${escapeHtml(business.logo)}" alt="">` : ""}
      <div class="center">
        <div class="title">${escapeHtml(business.shopName || "Shop Name")}</div>
        ${business.branchName ? `<div>${escapeHtml(business.branchName)}</div>` : ""}
        ${business.address ? `<div class="muted">${escapeHtml(business.address)}</div>` : ""}
        ${business.phoneNumber ? `<div class="muted">Phone: ${escapeHtml(business.phoneNumber)}</div>` : ""}
        ${business.taxNumber ? `<div class="muted">GSTIN / Tax: ${escapeHtml(business.taxNumber)}</div>` : ""}
      </div>
      <div class="line"></div>
      <div class="row"><span>${escapeHtml(documentLabel)}</span><span>${escapeHtml(bill.invoiceNumber || "-")}</span></div>
      <div class="row"><span>Date</span><span>${escapeHtml(new Date(bill.invoiceDate || Date.now()).toLocaleString("en-IN"))}</span></div>
      ${format.showCashierName ? `<div class="row"><span>Cashier</span><span>${escapeHtml(bill.cashierName || "Admin")}</span></div>` : ""}
      ${counterName ? `<div class="row"><span>Counter</span><span>${counterName}</span></div>` : ""}
      ${format.showCustomerName && customer ? `<div class="row"><span>Customer</span><span>${escapeHtml(customer)}</span></div>` : ""}
      ${format.showCustomerPhone && bill.customer?.phone ? `<div class="row"><span>Phone</span><span>${escapeHtml(bill.customer.phone)}</span></div>` : ""}
      <div class="line"></div>
      ${
        itemRows
          ? `<table class="items-table">
              <thead>
                <tr>
                  <th class="name-col">Item</th>
                  <th class="qty-col">Qty</th>
                  <th class="rate-col">Rate</th>
                  <th class="amount-col">Amount</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>`
          : `<div class="muted center">No items</div>`
      }
      <div class="line"></div>
      <div class="row"><span>Subtotal</span><span>${money(bill.subTotal || total)}</span></div>
      ${format.showDiscount ? `<div class="row"><span>Discount</span><span>${money(bill.discountAmount)}</span></div>` : ""}
      ${format.showTaxBreakup ? `<div class="row"><span>Tax</span><span>${money(bill.taxAmount)}</span></div>` : ""}
      <div class="row total"><span>Total</span><span>${money(total)}</span></div>
      ${payment.showPaymentMethod ? `<div class="row"><span>Payment</span><span>${escapeHtml(paymentMethod(bill) || bill.paymentStatus || "UNPAID")}</span></div>` : ""}
      ${payment.showPaidAmount ? `<div class="row"><span>Paid</span><span>${money(paid)}</span></div>` : ""}
      ${payment.showBalanceAmount ? `<div class="row"><span>${change > 0 ? "Change" : "Balance"}</span><span>${money(change > 0 ? change : balance)}</span></div>` : ""}
      <div class="line"></div>
      ${footer.thankYouMessage ? `<div class="center">${escapeHtml(footer.thankYouMessage)}</div>` : ""}
      ${footer.returnPolicy ? `<div class="center muted">${escapeHtml(footer.returnPolicy)}</div>` : ""}
      ${footer.termsText ? `<div class="center muted">${escapeHtml(footer.termsText)}</div>` : ""}
      ${footer.qrCode ? `<img class="qr" src="${escapeHtml(footer.qrCode)}" alt="">` : ""}
    </div>
  `;
}

function renderReceiptDocument(bill, settings, options = {}) {
  const copies = Math.max(1, Number(options.copies || 1));
  const isThermal = settings.billFormat.receiptSize !== "A4";

  const receiptCopies = Array.from({ length: copies }, (_, index) => {
    const receiptHtml = renderReceiptHtml(bill, settings, {
      documentLabel: "Bill",
      includeStyle: false,
    });
    return `
      <div class="receipt-copy">
        ${receiptHtml}
      </div>
    `;
  }).join("");

  return `
    <!doctype html>
    <html>
      <head><title>${escapeHtml(bill.invoiceNumber || "Receipt")}</title></head>
      <body>
        <style>${pageCss(settings, { forPrint: true })}</style>
        ${receiptCopies}
      </body>
    </html>
  `;
}

export function printReceipt(bill, settings, options = {}) {
  const frame = window.document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  frame.style.opacity = "0";

  const cleanupDelay = Number(options.cleanupDelay || 3000);
  const cleanup = () => {
    window.setTimeout(() => {
      if (frame.parentNode) {
        frame.parentNode.removeChild(frame);
      }
    }, cleanupDelay);
  };

  let printRequested = false;
  const doPrint = (printWindow) => {
    if (!printWindow || printRequested) {
      cleanup();
      return;
    }

    printRequested = true;
    printWindow.focus();
    printWindow.onafterprint = cleanup;
    printWindow.print();
  };

  frame.onload = () => {
    const printWindow = frame.contentWindow;
    if (!printWindow) {
      frame.remove();
      return;
    }

    setTimeout(() => doPrint(printWindow), 100);
  };

  window.document.body.appendChild(frame);
  const frameDocument = frame.contentDocument;
  if (!frameDocument) {
    frame.remove();
    return false;
  }

  frameDocument.open();
  frameDocument.write(renderReceiptDocument(bill, settings, options));
  frameDocument.close();

  return true;
}

function invoicePrintSettings(settings) {
  const invoiceFormat = settings.invoiceFormat || {};

  return {
    ...settings,
    billFormat: {
      ...settings.billFormat,
      receiptSize: "A4",
      defaultPaper: "NORMAL",
      showLogo: invoiceFormat.showLogo,
      showCashierName: false,
      showCustomerName: invoiceFormat.showCustomerName,
      showCustomerPhone: invoiceFormat.showCustomerPhone,
      showSku: invoiceFormat.showSku,
      showBarcode: false,
      showHsnCode: invoiceFormat.showHsnCode,
      showTaxBreakup: invoiceFormat.showTaxBreakup,
      showDiscount: invoiceFormat.showDiscount,
    },
    payment: {
      ...settings.payment,
      showPaymentMethod: invoiceFormat.showPaymentMethod,
      showPaidAmount: invoiceFormat.showPaidAmount,
      showBalanceAmount: invoiceFormat.showBalanceAmount,
    },
  };
}

export function renderInvoiceHtml(invoice, settings, options = {}) {
  return renderReceiptHtml(invoice, invoicePrintSettings(settings), {
    ...options,
    documentLabel: "Invoice",
  });
}

export function printInvoice(invoice, settings) {
  const printWindow = window.open("", "_blank", "width=900,height=720");
  if (!printWindow) return false;

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head><title>${escapeHtml(invoice.invoiceNumber || "Invoice")}</title></head>
      <body>
        ${renderInvoiceHtml(invoice, settings, { forPrint: true })}
        <script>
          window.onload = () => {
            window.print();
            window.onafterprint = () => window.close();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
  return true;
}
