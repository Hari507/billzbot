import { useEffect, useMemo, useRef, useState } from "react";
import Barcode from "react-barcode";
import stickerStyles from "./BarcodeSticker.css?raw";
import "./BarcodeSticker.css";

export default function ProductSticker({ product }) {
  const barcode = product.barcode || "0000000000000";

  return (
    <div className="sticker">
      <div className="namebox">
        <p className="name">{product.name}</p>
        <p className="description">{product.description}</p>
      </div>

      <div className="barcode-graphic">
        <Barcode
          value={barcode}
          format="CODE128"
          width={1.4}
          height={34}
          margin={0}
          fontSize={10}
          displayValue
        />
      </div>
      <div className="pricebox">
        <p className="mrp">MRP: Rs. {product.mrp}</p>
        <p className="price">Price: Rs. {product.sellingPrice}</p>
      </div>
    </div>
  );
}

function printStickerSheet(sheetElement, stickerCount) {
  if (!sheetElement) return;

  const frame = document.createElement("iframe");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";

  document.body.appendChild(frame);

  const printDocument = frame.contentDocument;
  const printWindow = frame.contentWindow;
  if (!printDocument || !printWindow) {
    document.body.removeChild(frame);
    return;
  }

  const rowCount = Math.max(Math.ceil(stickerCount / 2), 1);

  printDocument.open();
  printDocument.write(`
    <!doctype html>
    <html class="sticker-print-document">
      <head>
        <title>Barcode Stickers</title>
        <style>
          ${stickerStyles}

          html.sticker-print-document,
          html.sticker-print-document body {
            width: 100mm;
            min-height: ${rowCount * 25}mm;
            margin: 0;
            padding: 0;
            overflow: hidden;
          }

          html.sticker-print-document .sheet {
            position: static;
            width: 100mm;
            height: ${rowCount * 25}mm;
            margin: 0;
            padding: 0;
          }

          @media print {
            html.sticker-print-document,
            html.sticker-print-document body {
              width: 100mm;
              min-height: ${rowCount * 25}mm;
              margin: 0;
              padding: 0;
              overflow: hidden;
            }

            html.sticker-print-document body * {
              visibility: visible;
            }

            html.sticker-print-document .sheet {
              position: static;
              width: 100mm;
              height: ${rowCount * 25}mm;
              margin: 0;
              padding: 0;
            }

            @page {
              size: 100mm 25mm;
              margin: 0;
            }
          }
        </style>
      </head>
      <body>${sheetElement.outerHTML}</body>
    </html>
  `);
  printDocument.close();

  const cleanup = () => {
    setTimeout(() => {
      if (frame.parentNode) {
        frame.parentNode.removeChild(frame);
      }
    }, 100);
  };

  setTimeout(() => {
    printWindow.focus();
    printWindow.onafterprint = cleanup;
    printWindow.print();
  }, 100);
}

export function StickerSheet({ products }) {
  const [quantity, setQuantity] = useState(1);
  const [generatedQuantity, setGeneratedQuantity] = useState(1);
  const sheetRef = useRef(null);
  const safeProducts = useMemo(
    () => products.filter((product) => product?.barcode),
    [products],
  );
  const stickers = useMemo(
    () =>
      Array.from({ length: generatedQuantity }, (_, index) =>
        safeProducts.map((product) => ({
          ...product,
          stickerKey: `${product.id || product.sku || product.barcode}-${index}`,
        })),
      ).flat(),
    [generatedQuantity, safeProducts],
  );

  useEffect(() => {
    setQuantity(1);
    setGeneratedQuantity(1);
  }, [products]);

  const handleGenerate = () => {
    const nextQuantity = Math.min(Math.max(Number(quantity) || 1, 1), 500);
    setQuantity(nextQuantity);
    setGeneratedQuantity(nextQuantity);
  };

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 print:hidden sm:flex-row sm:items-end">
        <div>
          <label
            htmlFor="barcodeQuantity"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            No. of barcodes
          </label>
          <input
            id="barcodeQuantity"
            type="number"
            min="1"
            max="500"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            className="w-40 rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          className="rounded-sm bg-gray-700 px-4 py-2 text-sm text-white"
        >
          Generate
        </button>

        <button
          type="button"
          onClick={() => printStickerSheet(sheetRef.current, stickers.length)}
          disabled={stickers.length === 0}
          className="rounded-sm border border-gray-300 px-4 py-2 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Print
        </button>
      </div>

      {safeProducts.length === 0 ? (
        <p className="text-sm text-red-600">
          Barcode is required before printing stickers.
        </p>
      ) : (
        <div ref={sheetRef} className="sheet">
          {stickers.map((product) => (
            <ProductSticker key={product.stickerKey} product={product} />
          ))}
        </div>
      )}
    </>
  );
}
