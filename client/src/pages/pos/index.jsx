import { useEffect, useMemo, useRef, useState } from "react";
import {
  IndianRupee,
  Minus,
  Pause,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Modal from "@/components/Modal";
import api from "@/api/axiosInstance";
import {
  ErrorText,
  NumberField,
  SelectField,
  useInventoryOptions,
} from "@/pages/inventory/sharedFields";
import { useCustomerOptions } from "@/pages/sales/sharedOptions";
import { printReceipt } from "@/pages/pos/receipt";
import { useAuthStore } from "@/store/useAuthStore";
import { usePosBillingStore } from "@/store/usePosBillingStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { showErrorToast, showSuccessToast } from "@/store/useToastStore";
import { useConfirm } from "@/components/AlertProvider";

const PAYMENT_METHOD_OPTIONS = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "DEBIT_CARD", label: "Debit Card" },
  { value: "NET_BANKING", label: "Net Banking" },
  // { value: "STORE_CREDIT", label: "Store Credit" },
  // { value: "CHEQUE", label: "Cheque" },
];

const DISCOUNT_TYPE_OPTIONS = [
  { value: "NONE", label: "None" },
  { value: "PERCENTAGE", label: "%" },
  { value: "FLAT", label: "Flat" },
];

function Money({ value }) {
  return (
    <span className="inline-flex items-center py-1">
      <IndianRupee aria-hidden="true" className="mr-1 size-4 text-gray-400" />
      {Number(value || 0).toFixed(2)}
    </span>
  );
}

function useProductSearch() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api
      .get("products", { params: { page: 1, limit: 1000, activeOnly: true } })
      .then((response) => {
        if (!isMounted) return;
        setProducts(response.data?.data || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setProducts([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return products;
}

function useInventoryStock() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    api
      .get("inventory/available", { params: { page: 1, limit: 1000 } })
      .then((response) => {
        if (!isMounted) return;
        setInventory(response.data?.data || []);
        setLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setInventory([]);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { inventory, loading };
}

function lineTotal(item) {
  return lineBreakup(item).lineTotal;
}

function roundMoney(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function lineBreakup(item) {
  const subTotal = roundMoney(
    Number(item.quantity || 0) * Number(item.unitPrice || 0),
  );
  const rawDiscount = Number(item.discountValue || 0);
  const discount =
    item.discountType === "PERCENTAGE"
      ? roundMoney(subTotal * (rawDiscount / 100))
      : item.discountType === "FLAT"
        ? roundMoney(rawDiscount)
        : 0;
  const taxableAmount = Math.max(0, roundMoney(subTotal - discount));
  const taxAmount = roundMoney(
    taxableAmount * (Number(item.taxRate || 0) / 100),
  );

  return {
    subTotal,
    discount,
    taxAmount,
    lineTotal: roundMoney(taxableAmount + taxAmount),
  };
}

function billBreakup(items) {
  return items.reduce(
    (totals, item) => {
      const line = lineBreakup(item);
      return {
        subTotal: totals.subTotal + line.subTotal,
        discount: totals.discount + line.discount,
        taxAmount: totals.taxAmount + line.taxAmount,
        total: roundMoney(totals.total + line.lineTotal),
      };
    },
    { subTotal: 0, discount: 0, taxAmount: 0, total: 0 },
  );
}

export default function PosBillingPage() {
  const confirmAction = useConfirm();
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const paymentModalRef = useRef(null);
  const products = useProductSearch();
  const { inventory: inventoryStock, loading: inventoryStockLoading } =
    useInventoryStock();
  const customerOptions = useCustomerOptions();
  const { batchOptions, warehouseOptions } = useInventoryOptions();
  const store = usePosBillingStore();
  const settings = useSettingsStore((state) => state.data);
  const fetchSettings = useSettingsStore((state) => state.fetchSettings);
  const can = useAuthStore((state) => state.hasPermission);
  const {
    errors,
    error,
    cancelling,
    formData,
    holding,
    lastBill,
    nextBillNumber,
    saving,
  } = store;
  const [productSearch, setProductSearch] = useState("");

  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();
    if (!search) return products.slice(0, 8);
    return products
      .filter((product) =>
        [product.sku, product.barcode, product.name]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search)),
      )
      .slice(0, 8);
  }, [productSearch, products]);
  const exactScannedProduct = useMemo(() => {
    const search = productSearch.trim().toLowerCase();
    if (!search) return null;

    return (
      products.find((product) =>
        [product.barcode, product.sku]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase() === search),
      ) || null
    );
  }, [productSearch, products]);

  const totals = billBreakup(formData.items);
  const total = totals.total;
  const hasBatchedItems = formData.items.some((item) => item.isBatched);
  const canCreateInvoices = can("invoices.create");
  const isPaidBill = formData.paymentStatus === "PAID";

  useEffect(() => {
    if (!formData.warehouseId && warehouseOptions.length > 0) {
      store.setField("warehouseId", warehouseOptions[0].value);
    }
  }, [formData.warehouseId, store.setField, warehouseOptions]);

  useEffect(() => {
    store.fetchNextBillNumber();
  }, [store.fetchNextBillNumber]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const availableQuantityForEntry = (entry) => {
    if (
      entry?.availableQuantity !== undefined &&
      entry?.availableQuantity !== null
    ) {
      return Number(entry.availableQuantity || 0);
    }

    return (
      Number(entry?.quantityOnHand || 0) - Number(entry?.reservedQuantity || 0)
    );
  };

  const stockEntriesFor = ({ productId, warehouseId, batchId }) =>
    inventoryStock.filter((entry) => {
      const matchesProduct = Number(entry.productId) === Number(productId);
      const matchesWarehouse =
        Number(entry.warehouseId) === Number(warehouseId);
      const matchesBatch =
        batchId === undefined
          ? true
          : Number(entry.batchId || 0) === Number(batchId || 0);

      return matchesProduct && matchesWarehouse && matchesBatch;
    });

  const availableStockFor = ({ productId, warehouseId, batchId }) =>
    stockEntriesFor({ productId, warehouseId, batchId }).reduce(
      (sum, entry) => sum + availableQuantityForEntry(entry),
      0,
    );

  const getDefaultBatchId = (productId) => {
    const productBatches = batchOptions
      .filter((batch) => Number(batch.productId) === Number(productId))
      .sort((first, second) => {
        if (!first.expiryDate && !second.expiryDate) return 0;
        if (!first.expiryDate) return 1;
        if (!second.expiryDate) return -1;
        return new Date(first.expiryDate) - new Date(second.expiryDate);
      });

    if (!formData.warehouseId) return productBatches[0]?.value || "";

    const stockedBatch = productBatches.find(
      (batch) =>
        availableStockFor({
          productId,
          warehouseId: formData.warehouseId,
          batchId: batch.value,
        }) > 0,
    );

    return stockedBatch?.value || productBatches[0]?.value || "";
  };

  const batchOptionsFor = (productId) =>
    batchOptions.filter(
      (batch) => Number(batch.productId) === Number(productId),
    );

  const showStockToast = (message) => {
    showErrorToast(message);
  };

  const canUseStock = ({ product, batchId, nextQuantity }) => {
    const warehouseId = formData.warehouseId;
    if (!warehouseId) return true;
    if (inventoryStockLoading) return true;

    const isBatched = Boolean(product.isBatched);
    if (isBatched && !batchId) {
      showStockToast(`Select a batch for ${product.name}.`);
      return false;
    }

    const available = availableStockFor({
      productId: product.id,
      warehouseId,
      batchId: isBatched ? batchId : undefined,
    });

    if (nextQuantity <= available) return true;

    showStockToast(
      `Insufficient stock for ${product.name}. Available: ${available}.`,
    );
    return false;
  };

  const handleAddProduct = (product) => {
    const existingItem = formData.items.find(
      (item) => Number(item.productId) === Number(product.id),
    );
    const batchId = product.isBatched
      ? existingItem?.batchId || getDefaultBatchId(product.id)
      : "";
    const nextQuantity = Number(existingItem?.quantity || 0) + 1;

    if (!canUseStock({ product, batchId, nextQuantity })) return;

    store.addProduct({
      ...product,
      batchId,
    });
    setProductSearch("");
    searchInputRef.current?.focus();
  };

  const handleIncreaseQuantity = (item, index) => {
    const product = products.find(
      (entry) => Number(entry.id) === Number(item.productId),
    );
    const nextQuantity = Number(item.quantity) + 1;

    if (
      product &&
      !canUseStock({ product, batchId: item.batchId, nextQuantity })
    ) {
      return;
    }

    store.setItemField(index, "quantity", nextQuantity);
  };

  const handleQuantityChange = (item, index, value) => {
    const nextQuantity = Number(value);
    if (!Number.isFinite(nextQuantity) || nextQuantity < 1) {
      store.setItemField(index, "quantity", value);
      return;
    }

    const product = products.find(
      (entry) => Number(entry.id) === Number(item.productId),
    );

    if (
      product &&
      !canUseStock({ product, batchId: item.batchId, nextQuantity })
    ) {
      return;
    }

    store.setItemField(index, "quantity", value);
  };

  const handleBatchChange = (item, index, batchId) => {
    const product = products.find(
      (entry) => Number(entry.id) === Number(item.productId),
    );

    if (
      product &&
      !canUseStock({
        product,
        batchId,
        nextQuantity: Number(item.quantity || 1),
      })
    ) {
      return;
    }

    store.setItemField(index, "batchId", batchId);
  };

  const handleProductSearchChange = (event) => {
    setProductSearch(event.target.value);
  };

  const handleProductSearchKeyDown = (event) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    const product = exactScannedProduct || filteredProducts[0];
    if (product) handleAddProduct(product);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!store.validate()) return;
    paymentModalRef.current?.open();
  };

  const handleSaveAndPrint = async () => {
    if (!store.validate()) return;
    const result = await store.saveBill();
    if (result) {
      paymentModalRef.current?.close();
      const printStarted = printReceipt(result, settings, { copies: 2 });
      if (printStarted) {
        showSuccessToast("Bill saved and sent to printer.");
      } else {
        showErrorToast("Bill saved. Please allow printing and try again.");
      }
      navigate("/pos");
    }
  };

  const handleHoldBill = async () => {
    if (!store.validate()) return;
    const result = await store.holdBill();
    if (result) navigate("/pos");
  };

  const handleCancelBill = async () => {
    if (formData.items.length === 0) {
      store.resetBill();
      store.fetchNextBillNumber();
      navigate("/pos");
      return;
    }

    if (!store.validate()) return;
    if (!(await confirmAction("Cancel this bill and mark it as CANCELLED?")))
      return;

    const result = await store.cancelBill();
    if (result) navigate("/pos");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-36">
      <div className="space-y-4">
        <div className="rounded-sm border border-gray-200 bg-white p-4">
          <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)_minmax(0,1fr)]">
            <div className="rounded-sm border border-gray-200 bg-gray-50 px-3 py-2">
              <div className="text-xs font-medium uppercase text-gray-500">
                Bill Number
              </div>
              <div className="mt-1 text-sm font-semibold text-gray-900">
                {formData.invoiceNumber || nextBillNumber || "Will be assigned"}
              </div>
            </div>
            <SelectField
              error={errors.customerId}
              label="Customer"
              name="customerId"
              value={formData.customerId}
              onChange={(event) =>
                store.setField(event.target.name, event.target.value)
              }
              options={customerOptions}
              placeholder="Walk-in customer"
            />
            <SelectField
              error={errors.warehouseId}
              label="Warehouse"
              name="warehouseId"
              value={formData.warehouseId}
              onChange={(event) =>
                store.setField(event.target.name, event.target.value)
              }
              options={warehouseOptions}
              placeholder="Select warehouse"
            />
          </div>
        </div>

        <div className="rounded-sm border border-gray-200 bg-white">
          <div className="border-b border-gray-200 p-4">
            <label
              className="mb-1 block text-sm font-medium text-gray-700"
              htmlFor="productSearch"
            >
              Product
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
              <input
                id="productSearch"
                ref={searchInputRef}
                value={productSearch}
                onChange={handleProductSearchChange}
                onKeyDown={handleProductSearchKeyDown}
                className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="Search SKU, barcode, or product name"
              />
              {productSearch.trim() && filteredProducts.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-sm border border-gray-200 bg-white shadow-lg">
                  {filteredProducts.map((product) => (
                    <button
                      type="button"
                      key={product.id}
                      onClick={() => handleAddProduct(product)}
                      className="flex w-full items-center justify-between gap-3 border-b border-gray-100 px-3 py-2 text-left last:border-b-0 hover:bg-blue-50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-gray-900">
                          {product.name}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                          {product.sku}
                          {product.barcode ? ` / ${product.barcode}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-medium text-gray-900">
                        <Money value={product.sellingPrice} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* {!productSearch.trim() && (
              <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <button
                    type="button"
                    key={product.id}
                    onClick={() => handleAddProduct(product)}
                    className="rounded-sm border border-gray-200 p-3 text-left hover:border-blue-300 hover:bg-blue-50"
                  >
                    <div className="truncate text-sm font-medium text-gray-900">
                      {product.name}
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-gray-500">
                      <span className="truncate">{product.sku}</span>
                      <Money value={product.sellingPrice} />
                    </div>
                  </button>
                ))}
              </div>
            )} */}
          </div>

          <ErrorText message={errors.items} />

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="w-32 px-4 py-3 font-medium">Qty</th>
                  <th className="w-36 px-4 py-3 font-medium">Price</th>
                  <th className="w-56 px-4 py-3 font-medium">Discount</th>
                  {/* {hasBatchedItems && (
                    <th className="w-40 px-4 py-3 font-medium">Batch</th>
                  )} */}
                  <th className="w-28 px-4 py-3 font-medium">Tax</th>
                  <th className="w-32 px-4 py-3 font-medium">Total</th>
                  <th className="w-16 px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {formData.items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={hasBatchedItems ? 8 : 7}
                      className="px-4 py-10 text-center text-sm text-gray-500"
                    >
                      Add products to start billing.
                    </td>
                  </tr>
                ) : (
                  formData.items.map((item, index) => (
                    <tr key={item.productId}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">
                          {item.name}
                        </div>
                        <div className="text-xs text-gray-500">{item.sku}</div>
                        <ErrorText
                          message={errors[`items.${index}.productId`]}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            className="rounded-sm border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
                            onClick={() =>
                              store.setItemField(
                                index,
                                "quantity",
                                Math.max(1, Number(item.quantity) - 1),
                              )
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(event) =>
                              handleQuantityChange(
                                item,
                                index,
                                event.target.value,
                              )
                            }
                            className="h-9 w-16 rounded-sm border border-gray-300 px-2 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                          />
                          <button
                            type="button"
                            className="rounded-sm border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
                            onClick={() => handleIncreaseQuantity(item, index)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <ErrorText
                          message={errors[`items.${index}.quantity`]}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <NumberField
                          error={errors[`items.${index}.unitPrice`]}
                          min="1"
                          name="unitPrice"
                          value={item.unitPrice}
                          onChange={(event) =>
                            store.setItemField(
                              index,
                              "unitPrice",
                              event.target.value,
                            )
                          }
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
                          <select
                            value={item.discountType || "NONE"}
                            onChange={(event) => {
                              store.setItemField(
                                index,
                                "discountType",
                                event.target.value,
                              );
                              if (event.target.value === "NONE") {
                                store.setItemField(index, "discountValue", 0);
                              }
                            }}
                            className="h-9 rounded-sm border border-gray-300 px-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                            aria-label="Discount type"
                          >
                            {DISCOUNT_TYPE_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="0"
                            max={
                              item.discountType === "PERCENTAGE"
                                ? "100"
                                : undefined
                            }
                            step="0.01"
                            value={item.discountValue || 0}
                            disabled={(item.discountType || "NONE") === "NONE"}
                            onChange={(event) =>
                              store.setItemField(
                                index,
                                "discountValue",
                                event.target.value,
                              )
                            }
                            className="h-9 rounded-sm border border-gray-300 px-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:bg-gray-100 disabled:text-gray-400"
                            aria-label="Discount value"
                          />
                        </div>
                        <ErrorText
                          message={
                            errors[`items.${index}.discountType`] ||
                            errors[`items.${index}.discountValue`]
                          }
                        />
                      </td>
                      {/* {hasBatchedItems && (
                        <td className="px-4 py-3">
                          {item.isBatched ? (
                            <SelectField
                              error={errors[`items.${index}.batchId`]}
                              label="Batch"
                              name="batchId"
                              value={item.batchId}
                              onChange={(event) =>
                                handleBatchChange(
                                  item,
                                  index,
                                  event.target.value,
                                )
                              }
                              options={batchOptionsFor(item.productId)}
                              placeholder="Select batch"
                            />
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </td>
                      )} */}
                      <td className="px-4 py-3 text-gray-600">
                        <div>{Number(item.taxRate || 0).toFixed(2)}%</div>
                        {item.taxRate ? (
                          <div className="text-xs text-gray-500">
                            <Money value={lineBreakup(item).taxAmount} />
                          </div>
                        ) : (
                          ""
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        <Money value={lineTotal(item)} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => store.removeItem(index)}
                          className="rounded-sm border border-red-200 p-2 text-red-600 hover:bg-red-50"
                          aria-label="Remove item"
                        >
                          <Trash size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-200 bg-gray-50 px-4 py-3">
            {error && (
              <div className="mb-3 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="flex justify-end">
              <div className="ml-auto w-full max-w-sm space-y-1 text-sm">
                <div className="flex items-center justify-between gap-6">
                  <span className="text-gray-500">Items</span>
                  <span className="font-semibold text-gray-900">
                    {formData.items.length}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    <Money value={totals.subTotal} />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <span className="text-gray-500">Discount</span>
                  <span className="font-semibold text-gray-900">
                    <Money value={totals.discount} />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-6">
                  <span className="text-gray-500">Tax</span>
                  <span className="font-semibold text-gray-900">
                    <Money value={totals.taxAmount} />
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-6 border-t border-gray-200 pt-2">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="text-xl font-semibold text-gray-900">
                    <Money value={total} />
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="submit"
                  disabled={saving || !canCreateInvoices}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-gray-700 px-4 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  disabled={
                    holding || formData.items.length === 0 || !canCreateInvoices
                  }
                  onClick={handleHoldBill}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-amber-300 px-4 text-sm font-medium text-amber-700 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Pause size={16} />
                  {holding ? "Holding..." : "Hold"}
                </button>
                <button
                  type="button"
                  disabled={cancelling || !canCreateInvoices}
                  onClick={handleCancelBill}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RotateCcw size={16} />
                  {cancelling ? "Cancelling..." : "Cancel"}
                </button>
                <button
                  type="button"
                  disabled={!lastBill}
                  onClick={() => {
                    if (!lastBill) return;
                    printReceipt(lastBill, settings);
                    navigate("/pos");
                  }}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-sm border border-green-300 px-4 text-sm font-medium text-green-700 hover:bg-green-50 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-white"
                >
                  <Printer size={16} />
                  Print
                </button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <ErrorText message={errors.paymentStatus} />
              <ErrorText message={errors.paymentMethod} />
            </div>
          </div>
        </div>
      </div>

      <Modal
        ref={paymentModalRef}
        title="Confirm Payment"
        size="max-w-3xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => paymentModalRef.current?.close()}
              className="rounded-sm border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || !canCreateInvoices}
              onClick={handleSaveAndPrint}
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Printer size={16} />
              {saving ? "Saving..." : "Save & Print"}
            </button>
          </>
        }
      >
        <div className="grid gap-4">
          <div className="grid gap-3 rounded-sm border border-gray-200 bg-gray-50 p-4 sm:grid-cols-5">
            <div>
              <div className="text-xs font-medium uppercase text-gray-500">
                Bill No
              </div>
              <div className="mt-1 font-semibold text-gray-900">
                {formData.invoiceNumber || nextBillNumber || "Will be assigned"}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium uppercase text-gray-500">
                Subtotal
              </div>
              <div className="mt-1 font-semibold text-gray-900">
                <Money value={totals.subTotal} />
              </div>
            </div>
            <div>
              <div className="text-xs font-medium uppercase text-gray-500">
                Discount
              </div>
              <div className="mt-1 font-semibold text-gray-900">
                <Money value={totals.discount} />
              </div>
            </div>
            <div>
              <div className="text-xs font-medium uppercase text-gray-500">
                Tax
              </div>
              <div className="mt-1 font-semibold text-gray-900">
                <Money value={totals.taxAmount} />
              </div>
            </div>
            <div>
              <div className="text-xs font-medium uppercase text-gray-500">
                Total
              </div>
              <div className="mt-1 text-lg font-semibold text-gray-900">
                <Money value={total} />
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-medium text-gray-700">
              Payment Status
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "PAID", label: "Paid" },
                { value: "UNPAID", label: "Unpaid" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => store.setField("paymentStatus", option.value)}
                  className={`h-10 rounded-sm border px-3 text-sm font-medium ${
                    formData.paymentStatus === option.value
                      ? "border-gray-700 bg-gray-700 text-white"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <ErrorText message={errors.paymentStatus} />
          </div>

          {isPaidBill && (
            <div>
              <div className="mb-2 text-sm font-medium text-gray-700">
                Payment Method
              </div>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHOD_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      store.setField("paymentMethod", option.value)
                    }
                    className={`h-10 rounded-sm border px-3 text-sm font-medium ${
                      formData.paymentMethod === option.value
                        ? "border-gray-700 bg-gray-700 text-white"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <ErrorText message={errors.paymentMethod} />
            </div>
          )}
        </div>
      </Modal>
    </form>
  );
}
