import { useEffect, useMemo, useState } from "react";
import { Barcode, Printer, ReceiptText, Tags } from "lucide-react";
import { StickerSheet } from "@/components/Barcode/BarcodeSticker";
import {
  printReceipt,
  renderReceiptHtml,
  sampleReceiptBill,
} from "@/pages/pos/receipt";
import { useSettingsStore } from "@/store/useSettingsStore";

const sampleProducts = [
  {
    id: 1,
    name: "DemoWear Street Sneaker Black UK 8",
    description: "Black / UK 8",
    sku: "DEMO-SNK-BLK-8",
    barcode: "8901234567893",
    sellingPrice: 2499,
  },
  {
    id: 2,
    name: "DemoFresh Almond Milk 1L",
    description: "Unsweetened",
    sku: "DEMO-ALM-1L",
    barcode: "8902345678904",
    sellingPrice: 180,
  },
  {
    id: 3,
    name: "DemoTech USB-C Cable 1m",
    description: "Fast charge",
    sku: "DEMO-CBL-1M",
    barcode: "8903456789012",
    sellingPrice: 299,
  },
];

const receiptSizes = ["58MM", "80MM", "A4"];

function fieldClass() {
  return "h-10 rounded-sm border border-gray-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
}

function toggleClass(active) {
  return active
    ? "border-gray-700 bg-gray-700 text-white"
    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50";
}

export default function DevPrintPreviewPage() {
  const settings = useSettingsStore((state) => state.data);
  const fetchSettings = useSettingsStore((state) => state.fetchSettings);
  const [view, setView] = useState("receipt");
  const [receiptSize, setReceiptSize] = useState("80MM");
  const [paymentStatus, setPaymentStatus] = useState("PAID");
  const [receiptCopies, setReceiptCopies] = useState(2);
  const [showSku, setShowSku] = useState(true);
  const [showBarcode, setShowBarcode] = useState(true);
  const [showTaxBreakup, setShowTaxBreakup] = useState(true);
  const [showDiscount, setShowDiscount] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState(1);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const previewSettings = useMemo(
    () => ({
      ...settings,
      billFormat: {
        ...settings.billFormat,
        receiptSize,
        showSku,
        showBarcode,
        showTaxBreakup,
        showDiscount,
      },
    }),
    [receiptSize, settings, showBarcode, showDiscount, showSku, showTaxBreakup],
  );

  const previewBill = useMemo(
    () => ({
      ...sampleReceiptBill,
      invoiceNumber: "DEV-POS-000123",
      paymentStatus,
      amountPaid: paymentStatus === "PAID" ? sampleReceiptBill.grandTotal : 0,
      payments:
        paymentStatus === "PAID"
          ? [{ paymentMethod: "CASH", amountPaid: sampleReceiptBill.grandTotal }]
          : [],
    }),
    [paymentStatus],
  );

  const selectedProduct = useMemo(
    () =>
      sampleProducts.find(
        (product) => Number(product.id) === Number(selectedProductId),
      ) || sampleProducts[0],
    [selectedProductId],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Print Development
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Barcode sticker and POS receipt previews
          </p>
        </div>

        <div className="inline-flex w-full rounded-sm border border-gray-300 bg-white p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => setView("receipt")}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-sm border px-3 py-2 text-sm font-medium sm:flex-none ${toggleClass(
              view === "receipt",
            )}`}
          >
            <ReceiptText size={16} />
            Receipt
          </button>
          <button
            type="button"
            onClick={() => setView("barcode")}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-sm border px-3 py-2 text-sm font-medium sm:flex-none ${toggleClass(
              view === "barcode",
            )}`}
          >
            <Barcode size={16} />
            Barcode
          </button>
        </div>
      </div>

      {view === "receipt" ? (
        <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-4 rounded-sm border border-gray-200 bg-white p-4 print:hidden">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Receipt size
              </label>
              <select
                value={receiptSize}
                onChange={(event) => setReceiptSize(event.target.value)}
                className={`w-full ${fieldClass()}`}
              >
                {receiptSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Payment status
              </label>
              <select
                value={paymentStatus}
                onChange={(event) => setPaymentStatus(event.target.value)}
                className={`w-full ${fieldClass()}`}
              >
                <option value="PAID">Paid</option>
                <option value="UNPAID">Unpaid</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Copies
              </label>
              <input
                type="number"
                min="1"
                max="5"
                value={receiptCopies}
                onChange={(event) => setReceiptCopies(event.target.value)}
                className={`w-full ${fieldClass()}`}
              />
            </div>

            <div className="grid gap-2">
              {[
                ["showSku", "SKU", showSku, setShowSku],
                ["showBarcode", "Barcode", showBarcode, setShowBarcode],
                ["showTaxBreakup", "Tax", showTaxBreakup, setShowTaxBreakup],
                ["showDiscount", "Discount", showDiscount, setShowDiscount],
              ].map(([key, label, value, setter]) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-sm border border-gray-200 px-3 py-2 text-sm text-gray-700"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(event) => setter(event.target.checked)}
                    className="size-4 rounded border-gray-300"
                  />
                </label>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                printReceipt(previewBill, previewSettings, {
                  copies: receiptCopies,
                })
              }
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-sm bg-gray-700 px-4 text-sm font-medium text-white hover:bg-gray-800"
            >
              <Printer size={16} />
              Print Receipt
            </button>
          </div>

          <div className="min-h-[640px] overflow-auto bg-gray-100 p-6">
            <div
              className="mx-auto w-fit shadow-sm"
              dangerouslySetInnerHTML={{
                __html: renderReceiptHtml(previewBill, previewSettings),
              }}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
          <div className="space-y-4 rounded-sm border border-gray-200 bg-white p-4 print:hidden">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Product
              </label>
              <select
                value={selectedProductId}
                onChange={(event) => setSelectedProductId(event.target.value)}
                className={`w-full ${fieldClass()}`}
              >
                {sampleProducts.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-sm border border-gray-200 p-3 text-sm">
              <div className="text-gray-500">Name</div>
              <div className="truncate text-right font-medium text-gray-900">
                {selectedProduct.name}
              </div>
              <div className="text-gray-500">Barcode</div>
              <div className="truncate text-right font-medium text-gray-900">
                {selectedProduct.barcode}
              </div>
              <div className="text-gray-500">Price</div>
              <div className="text-right font-medium text-gray-900">
                {selectedProduct.sellingPrice}
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-sm bg-gray-100 px-3 py-2 text-sm text-gray-600">
              <Tags size={16} />
              2-up layout, 50mm x 25mm stickers
            </div>
          </div>

          <div className="min-h-[640px] overflow-auto bg-gray-100">
            <StickerSheet products={[selectedProduct]} />
          </div>
        </div>
      )}
    </div>
  );
}
