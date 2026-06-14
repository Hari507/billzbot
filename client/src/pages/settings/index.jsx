import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  CreditCard,
  Database,
  Download,
  FileText,
  Hash,
  ImagePlus,
  MessageSquareText,
  QrCode,
  ReceiptText,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { renderReceiptHtml, sampleReceiptBill } from "@/pages/pos/receipt";
import { useAuthStore } from "@/store/useAuthStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useConfirm } from "@/components/AlertProvider";
import SelectBox from "@/components/SelectBox";

const receiptSizeOptions = [
  { value: "58MM", label: "58mm" },
  { value: "80MM", label: "80mm" },
  { value: "A4", label: "A4" },
];

const paperOptions = [
  { value: "THERMAL", label: "Thermal" },
  { value: "NORMAL", label: "Normal" },
];

const resetOptions = [
  { value: "NEVER", label: "Never" },
  { value: "DAILY", label: "Daily" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "YEARLY", label: "Yearly" },
];

const billFormatToggles = [
  ["showLogo", "Show logo"],
  ["showCashierName", "Show cashier name"],
  ["showCustomerName", "Show customer name"],
  ["showCustomerPhone", "Show customer phone"],
  ["showSku", "Show SKU"],
  ["showBarcode", "Show barcode"],
  ["showHsnCode", "Show HSN code"],
  ["showTaxBreakup", "Show tax breakup"],
  ["showDiscount", "Show discount"],
];

const paymentToggles = [
  ["showPaymentMethod", "Show payment method"],
  ["showPaidAmount", "Show paid amount"],
  ["showBalanceAmount", "Show balance/change amount"],
  ["allowSplitPayment", "Allow split payment"],
];

const invoiceFormatToggles = [
  ["showLogo", "Show logo"],
  ["showCustomerName", "Show customer name"],
  ["showCustomerPhone", "Show customer phone"],
  ["showSku", "Show SKU"],
  ["showHsnCode", "Show HSN code"],
  ["showTaxBreakup", "Show tax breakup"],
  ["showDiscount", "Show discount"],
  ["showPaymentMethod", "Show payment method"],
  ["showPaidAmount", "Show paid amount"],
  ["showBalanceAmount", "Show balance/change amount"],
];

const barcodeLanguageOptions = [{ value: "TSPL", label: "TSPL" }];

function ErrorText({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-600">{message}</p>;
}

function Section({ children, icon: Icon, title }) {
  return (
    <section className="rounded-sm border border-gray-200 bg-white">
      <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3 text-sm font-semibold text-gray-800">
        <Icon className="size-4 text-gray-500" />
        {title}
      </div>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  );
}

function TextField({
  error,
  label,
  maxLength,
  name,
  onChange,
  placeholder,
  section,
  type = "text",
  value,
}) {
  return (
    <div>
      <label
        htmlFor={`${section}.${name}`}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <input
        id={`${section}.${name}`}
        type={type}
        value={value}
        min={type === "number" ? 1 : undefined}
        maxLength={maxLength}
        onChange={(event) => onChange(section, name, event.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-sm border px-3 py-2 text-sm outline-none focus:ring-2",
          error
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20",
        )}
      />
      <ErrorText message={error} />
    </div>
  );
}

function TextAreaField({ label, name, onChange, placeholder, section, value }) {
  return (
    <div>
      <label
        htmlFor={`${section}.${name}`}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <textarea
        id={`${section}.${name}`}
        value={value}
        rows={3}
        onChange={(event) => onChange(section, name, event.target.value)}
        placeholder={placeholder}
        className="w-full resize-none rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
      />
    </div>
  );
}

function SegmentedControl({ label, name, onChange, options, section, value }) {
  return (
    <div>
      <div className="mb-1 py-2 text-sm font-medium text-gray-700">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(section, name, option.value)}
            className={cn(
              "rounded-sm border px-3 py-2 text-sm font-medium",
              value === option.value
                ? "border-gray-700 bg-gray-700 text-white"
                : "border-gray-300 text-gray-700 hover:bg-gray-50",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToggleGrid({ items, onChange, section, values }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map(([name, label]) => (
        <label
          key={name}
          className="flex items-center justify-between gap-3 rounded-sm border border-gray-200 px-3 py-2 text-sm"
        >
          <span className="text-gray-700">{label}</span>
          <input
            type="checkbox"
            checked={Boolean(values[name])}
            onChange={(event) => onChange(section, name, event.target.checked)}
            className="size-4"
          />
        </label>
      ))}
    </div>
  );
}

function ImageField({ icon: Icon, label, name, onChange, section, value }) {
  const inputRef = useRef(null);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => onChange(section, name, reader.result || "");
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-sm border border-gray-200 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
          <Icon className="size-4 text-gray-500" />
          {label}
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-sm border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          <Upload size={14} />
          Upload
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      {value ? (
        <div className="flex items-center gap-3">
          <img
            src={value}
            alt=""
            className="h-16 w-16 rounded-sm border border-gray-200 object-contain"
          />
          <button
            type="button"
            onClick={() => onChange(section, name, "")}
            className="rounded-sm border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="flex h-16 items-center justify-center rounded-sm bg-gray-50 text-xs text-gray-500">
          No image selected
        </div>
      )}
    </div>
  );
}

const pageMeta = {
  business: {
    title: "Business Details",
    description:
      "Shop identity, branch information, address, tax number, and logo.",
  },
  billFormat: {
    title: "Bill Settings",
    description:
      "POS bill print format, numbering, and payment receipt settings.",
  },
  invoice: {
    title: "Invoice Settings",
    description: "Invoice print fields and invoice number sequence.",
  },
  printing: {
    title: "Printer Settings",
    description: "POS receipt and barcode label printer configuration.",
  },
  footer: {
    title: "Footer",
    description:
      "Thank you message, policies, terms, and QR code shown on receipts.",
  },
  database: {
    title: "Database",
    description:
      "Download a backup or reset operational data while keeping the main admin user.",
  },
};

function formatNumberExample(numberSettings = {}) {
  const prefix = numberSettings.prefix || "POS";

  const date = new Date();
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const startingNumber = Number(numberSettings.startingNumber) || 1;
  const number = String(startingNumber).padStart(6, "0");

  switch (numberSettings.resetNumbering) {
    case "DAILY":
      return `${prefix}-${year}-${month}-${day}-${number}`;

    case "MONTHLY":
      return `${prefix}-${year}-${month}-${number}`;

    case "YEARLY":
      return `${prefix}-${year}-${number}`;

    case "NEVER":
    default:
      return `${prefix}-${number}`;
  }
}

function ReceiptPreview({ billExample, data }) {
  const sampleBill = {
    ...sampleReceiptBill,
    invoiceNumber: billExample,
  };

  return (
    <Section icon={FileText} title="Receipt Preview">
      <div className="overflow-auto rounded-sm bg-gray-50 p-3">
        <div
          className="mx-auto w-fit"
          dangerouslySetInnerHTML={{
            __html: renderReceiptHtml(sampleBill, data),
          }}
        />
      </div>
    </Section>
  );
}

function BusinessDetailsPage({ data, errors, setField }) {
  return (
    <Section icon={Building2} title="Business Details">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Shop name"
          name="shopName"
          section="businessDetails"
          value={data.businessDetails.shopName}
          onChange={setField}
          placeholder="My Store"
          maxLength={160}
        />
        <TextField
          label="Branch name"
          name="branchName"
          section="businessDetails"
          value={data.businessDetails.branchName}
          onChange={setField}
          placeholder="Main Branch"
          maxLength={120}
        />
        <TextField
          error={errors["businessDetails.phoneNumber"]}
          label="Phone number"
          name="phoneNumber"
          section="businessDetails"
          value={data.businessDetails.phoneNumber}
          onChange={setField}
          placeholder="+91 98765 43210"
          maxLength={30}
        />
        <TextField
          label="GSTIN / tax number"
          name="taxNumber"
          section="businessDetails"
          value={data.businessDetails.taxNumber}
          onChange={setField}
          placeholder="GSTIN"
          maxLength={50}
        />
      </div>
      <TextAreaField
        label="Address"
        name="address"
        section="businessDetails"
        value={data.businessDetails.address}
        onChange={setField}
        placeholder="Shop address"
      />
      <ImageField
        icon={ImagePlus}
        label="Logo"
        name="logo"
        section="businessDetails"
        value={data.businessDetails.logo}
        onChange={setField}
      />
    </Section>
  );
}

function BillSettingsPage({ billExample, data, errors, setField }) {
  return (
    <Section icon={ReceiptText} title="Bill Settings">
      <div className="grid gap-4 sm:grid-cols-2">
        <SegmentedControl
          label="Receipt size"
          name="receiptSize"
          section="billFormat"
          value={data.billFormat.receiptSize}
          options={receiptSizeOptions}
          onChange={setField}
        />
        <SegmentedControl
          label="Default paper"
          name="defaultPaper"
          section="billFormat"
          value={data.billFormat.defaultPaper}
          options={paperOptions}
          onChange={setField}
        />
      </div>
      <ToggleGrid
        section="billFormat"
        values={data.billFormat}
        items={billFormatToggles}
        onChange={setField}
      />
      <div className="border-t border-gray-200 pt-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
          <Hash className="size-4 text-gray-500" />
          POS Bill Number
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            error={errors["billNumber.prefix"]}
            label="Prefix"
            name="prefix"
            section="billNumber"
            value={data.billNumber.prefix}
            onChange={setField}
            placeholder="POS"
            maxLength={12}
          />
          <TextField
            error={errors["billNumber.startingNumber"]}
            label="Starting number"
            name="startingNumber"
            section="billNumber"
            type="number"
            value={data.billNumber.startingNumber}
            onChange={setField}
          />
        </div>

        <SegmentedControl
          label="Reset numbering"
          name="resetNumbering"
          section="billNumber"
          value={data.billNumber.resetNumbering}
          options={resetOptions}
          onChange={setField}
        />
        <div className="rounded-sm bg-gray-50 my-2 px-2 py-2 text-sm text-gray-600">
          Example:{" "}
          <span className="font-medium text-gray-900">{billExample}</span>
        </div>
      </div>
      <div className="border-t border-gray-200 pt-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
          <CreditCard className="size-4 text-gray-500" />
          POS Payment Display
        </div>
        <ToggleGrid
          section="payment"
          values={data.payment}
          items={paymentToggles}
          onChange={setField}
        />
      </div>
    </Section>
  );
}

function InvoiceSettingsPage({ data, errors, invoiceExample, setField }) {
  return (
    <Section icon={FileText} title="Invoice Settings">
      <ToggleGrid
        section="invoiceFormat"
        values={data.invoiceFormat}
        items={invoiceFormatToggles}
        onChange={setField}
      />
      <div className="border-t border-gray-200 pt-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
          <Hash className="size-4 text-gray-500" />
          Invoice Number
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            error={errors["invoiceNumber.prefix"]}
            label="Prefix"
            name="prefix"
            section="invoiceNumber"
            value={data.invoiceNumber.prefix}
            onChange={setField}
            placeholder="INV"
            maxLength={12}
          />
          <TextField
            error={errors["invoiceNumber.startingNumber"]}
            label="Starting number"
            name="startingNumber"
            section="invoiceNumber"
            type="number"
            value={data.invoiceNumber.startingNumber}
            onChange={setField}
          />
        </div>
        <SegmentedControl
          label="Reset numbering"
          name="resetNumbering"
          section="invoiceNumber"
          value={data.invoiceNumber.resetNumbering}
          options={resetOptions}
          onChange={setField}
        />
        <div className="rounded-sm my-2  bg-gray-50 px-3 py-2 text-sm text-gray-600">
          Example:{" "}
          <span className="font-medium text-gray-900">{invoiceExample}</span>
        </div>
      </div>
    </Section>
  );
}

function PrintingSettingsPage({ data, errors, setField, printerOptions, printerError }) {
  return (
    <Section icon={QrCode} title="Printer Settings">
      <div className="grid gap-4 sm:grid-cols-2">
        {printerOptions.length > 0 ? (
          <SelectBox
            label="POS bill printer"
            name="billPrinterName"
            value={data.printing.billPrinterName}
            options={printerOptions}
            onSelect={(option) =>
              setField("printing", "billPrinterName", option.value)
            }
            placeholder="Choose POS printer"
            error={errors["printing.billPrinterName"]}
          />
        ) : (
          <TextField
            label="POS bill printer"
            name="billPrinterName"
            section="printing"
            value={data.printing.billPrinterName}
            onChange={setField}
            placeholder="Printer name"
          />
        )}
        <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Auto print in Tauri
              </p>
              <p className="text-sm text-gray-500">
                Send receipts directly to the native printer in the desktop app.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={Boolean(data.printing.autoPrintInTauri)}
                onChange={(event) =>
                  setField("printing", "autoPrintInTauri", event.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Enable
            </label>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
          <QrCode className="size-4 text-gray-500" />
          Barcode Label Printer
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {printerOptions.length > 0 ? (
            <SelectBox
              label="Barcode printer"
              name="barcodePrinterName"
              value={data.printing.barcodePrinterName}
              options={printerOptions}
              onSelect={(option) =>
                setField("printing", "barcodePrinterName", option.value)
              }
              placeholder="Choose barcode printer"
              error={errors["printing.barcodePrinterName"]}
            />
          ) : (
            <TextField
              label="Barcode printer"
              name="barcodePrinterName"
              section="printing"
              value={data.printing.barcodePrinterName}
              onChange={setField}
              placeholder="Printer name"
            />
          )}
          <SegmentedControl
            label="Label language"
            name="barcodeLanguage"
            section="printing"
            value={data.printing.barcodeLanguage}
            options={barcodeLanguageOptions}
            onChange={setField}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            error={errors["printing.labelWidthMm"]}
            label="Label width (mm)"
            name="labelWidthMm"
            section="printing"
            type="number"
            value={data.printing.labelWidthMm}
            onChange={setField}
          />
          <TextField
            error={errors["printing.labelHeightMm"]}
            label="Label height (mm)"
            name="labelHeightMm"
            section="printing"
            type="number"
            value={data.printing.labelHeightMm}
            onChange={setField}
          />
          <TextField
            error={errors["printing.stickerWidthMm"]}
            label="Sticker width (mm)"
            name="stickerWidthMm"
            section="printing"
            type="number"
            value={data.printing.stickerWidthMm}
            onChange={setField}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            error={errors["printing.stickersPerRow"]}
            label="Stickers per row"
            name="stickersPerRow"
            section="printing"
            type="number"
            value={data.printing.stickersPerRow}
            onChange={setField}
          />
          <TextField
            error={errors["printing.dpi"]}
            label="Printer DPI"
            name="dpi"
            section="printing"
            type="number"
            value={data.printing.dpi}
            onChange={setField}
          />
        </div>
        {printerError ? (
          <div className="rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            {printerError}
          </div>
        ) : printerOptions.length > 0 ? (
          <div className="rounded-sm border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            Native printer list loaded. Select a POS and barcode printer from the dropdowns.
          </div>
        ) : (
          <div className="rounded-sm border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600">
            No native printers detected. Enter printer names manually.
          </div>
        )}
      </div>
    </Section>
  );
}

function FooterPage({ data, setField }) {
  return (
    <Section icon={MessageSquareText} title="Footer">
      <TextField
        label="Thank you message"
        name="thankYouMessage"
        section="footer"
        value={data.footer.thankYouMessage}
        onChange={setField}
        placeholder="Thank you for shopping with us."
        maxLength={500}
      />
      <TextAreaField
        label="Return policy"
        name="returnPolicy"
        section="footer"
        value={data.footer.returnPolicy}
        onChange={setField}
        placeholder="Return policy text"
      />
      <TextAreaField
        label="Terms text"
        name="termsText"
        section="footer"
        value={data.footer.termsText}
        onChange={setField}
        placeholder="Terms and conditions"
      />
      <ImageField
        icon={QrCode}
        label="QR code / UPI QR"
        name="qrCode"
        section="footer"
        value={data.footer.qrCode}
        onChange={setField}
      />
    </Section>
  );
}

function DatabaseSettingsPage({
  busy,
  canUpdate,
  databaseError,
  onBackup,
  onImport,
  onReset,
}) {
  const confirmAction = useConfirm();
  const [confirmation, setConfirmation] = useState("");
  const [importConfirmation, setImportConfirmation] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const importInputRef = useRef(null);

  const handleImport = async () => {
    setImportMessage("");
    setResetMessage("");

    const file = importInputRef.current?.files?.[0];
    if (!file) {
      setImportMessage("Choose a JSON backup file first.");
      return;
    }

    const confirmed = await confirmAction(
      "This will replace the current database with the selected backup, including users, sessions, settings, stock, sales, and purchases. Continue?",
    );
    if (!confirmed) return;

    try {
      const backup = JSON.parse(await file.text());
      const result = await onImport({
        backup,
        confirmation: importConfirmation,
      });

      if (result) {
        setImportConfirmation("");
        if (importInputRef.current) importInputRef.current.value = "";
        setImportMessage(
          `Database import completed. Restored ${result.rowsImported} rows. Sign out and sign in again to continue.`,
        );
      }
    } catch {
      setImportMessage("Backup file is not valid JSON.");
    }
  };

  const handleReset = async () => {
    setResetMessage("");
    setImportMessage("");
    const confirmed = await confirmAction(
      "This will clear products, inventory, purchases, sales, customers, suppliers, settings, and all users except the main admin. Continue?",
    );
    if (!confirmed) return;

    const reset = await onReset(confirmation);
    if (reset) {
      setConfirmation("");
      setResetMessage(
        "Database reset completed. Only the main admin user remains.",
      );
    }
  };

  return (
    <div className="space-y-4">
      <Section icon={Database} title="Backup">
        <p className="text-sm text-gray-600">
          Download a JSON backup of users, roles, permissions, settings,
          catalog, inventory, purchases, sales, and billing data.
        </p>
        <button
          type="button"
          onClick={onBackup}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-sm border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Download size={16} />
          {busy ? "Preparing..." : "Download Backup"}
        </button>
      </Section>

      <Section icon={Upload} title="Import Backup">
        <div className="rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Import replaces the current database with a Billzbot JSON backup.
        </div>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          disabled={!canUpdate || busy}
          className="block w-full rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-700 file:mr-3 file:rounded-sm file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <div>
          <label
            htmlFor="importConfirmation"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Type IMPORT DATABASE to confirm
          </label>
          <input
            id="importConfirmation"
            value={importConfirmation}
            onChange={(event) => setImportConfirmation(event.target.value)}
            className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="IMPORT DATABASE"
          />
        </div>
        <button
          type="button"
          onClick={handleImport}
          disabled={!canUpdate || busy || importConfirmation !== "IMPORT DATABASE"}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload size={16} />
          {busy ? "Importing..." : "Import Backup"}
        </button>
        {importMessage && (
          <div className="rounded-sm border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {importMessage}
          </div>
        )}
      </Section>

      <Section icon={RotateCcw} title="Reset Database">
        <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          Reset clears business data, held bills, invoices, stock, settings,
          sessions, and every user except the main admin.
        </div>
        <div>
          <label
            htmlFor="resetConfirmation"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Type RESET DATABASE to confirm
          </label>
          <input
            id="resetConfirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            placeholder="RESET DATABASE"
          />
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={!canUpdate || busy || confirmation !== "RESET DATABASE"}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCcw size={16} />
          {busy ? "Resetting..." : "Reset Database"}
        </button>
        {databaseError && (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {databaseError}
          </div>
        )}
        {resetMessage && (
          <div className="rounded-sm border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {resetMessage}
          </div>
        )}
      </Section>
    </div>
  );
}

export default function SettingsPage({ page = "business" }) {
  const canUpdate = useAuthStore((state) =>
    state.hasPermission("settings.update"),
  );
  const {
    backupDatabase,
    data,
    databaseBusy,
    databaseError,
    error,
    errors,
    fetchSettings,
    importDatabase,
    loading,
    resetDatabase,
    saveSettings,
    saving,
    setField,
  } = useSettingsStore();
  const [savedMessage, setSavedMessage] = useState("");
  const [printerOptions, setPrinterOptions] = useState([]);
  const [printerError, setPrinterError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined" || !window.__TAURI__) return;

    let isMounted = true;

    async function loadNativePrinters() {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        const list = await invoke("get_available_printers");
        if (!isMounted) return;
        if (Array.isArray(list)) {
          setPrinterOptions(
            list.map((printer) => ({
              value: printer.name,
              label: printer.name,
            })),
          );
        }
      } catch (err) {
        if (!isMounted) return;
        setPrinterError("Unable to load native printer list.");
      }
    }

    loadNativePrinters();
    return () => {
      isMounted = false;
    };
  }, []);

  const billExample = useMemo(
    () => formatNumberExample(data.billNumber),
    [data.billNumber],
  );
  const invoiceExample = useMemo(
    () => formatNumberExample(data.invoiceNumber),
    [data.invoiceNumber],
  );
  const meta = pageMeta[page] || pageMeta.business;

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (page === "database") return;
    setSavedMessage("");
    const saved = await saveSettings();
    if (saved) setSavedMessage("Settings saved");
  };

  if (loading) {
    return (
      <div className="rounded-sm border border-gray-200 bg-white p-6 text-sm text-gray-500">
        Loading settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col gap-3 rounded-sm border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{meta.title}</h2>
          <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
        </div>
        {canUpdate && page !== "database" && (
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Settings"}
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {savedMessage && (
        <div className="rounded-sm border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {savedMessage}
        </div>
      )}

      {page === "database" ? (
        <DatabaseSettingsPage
          busy={databaseBusy}
          canUpdate={canUpdate}
          databaseError={databaseError}
          onBackup={backupDatabase}
          onImport={importDatabase}
          onReset={resetDatabase}
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          {page === "business" && (
            <BusinessDetailsPage
              data={data}
              errors={errors}
              setField={setField}
            />
          )}
          {page === "billFormat" && (
            <BillSettingsPage
              billExample={billExample}
              data={data}
              errors={errors}
              setField={setField}
            />
          )}
          {page === "invoice" && (
            <InvoiceSettingsPage
              data={data}
              errors={errors}
              invoiceExample={invoiceExample}
              setField={setField}
            />
          )}
          {page === "printing" && (
            <PrintingSettingsPage
              data={data}
              errors={errors}
              setField={setField}
              printerOptions={printerOptions}
              printerError={printerError}
            />
          )}
          {page === "footer" && <FooterPage data={data} setField={setField} />}
          <ReceiptPreview billExample={billExample} data={data} />
        </div>
      )}
    </form>
  );
}
