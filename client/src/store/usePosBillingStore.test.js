import { deepStrictEqual, strictEqual } from "node:assert";
import { describe, it, beforeEach } from "node:test";
import api from "../api/axiosInstance.js";
import { usePosBillingStore } from "./usePosBillingStore.js";

const sampleProduct = {
  id: 1,
  sku: "SKU-1",
  name: "Sample Product",
  isBatched: false,
  sellingPrice: 100,
  taxRate: 5,
  batchId: "",
};

const sampleHeldBill = {
  id: 55,
  invoiceNumber: "INV-55",
  customerId: 7,
  items: [
    {
      productId: 1,
      sku: "SKU-1",
      name: "Sample Product",
      isBatched: false,
      quantity: 2,
      unitPrice: 100,
      discountType: "NONE",
      discountValue: 0,
      taxRate: 5,
      batchId: "",
    },
  ],
};

describe("usePosBillingStore", () => {
  beforeEach(() => {
    usePosBillingStore.setState({
      formData: {
        heldBillId: null,
        invoiceNumber: "",
        customerId: "",
        warehouseId: "",
        paymentStatus: "PAID",
        paymentMethod: "CASH",
        transactionReference: "",
        items: [],
      },
      errors: {},
      error: null,
      bills: [],
      heldBills: [],
      nextBillNumber: "",
      loadingBills: false,
      loadingHeldBills: false,
      saving: false,
      holding: false,
      cancelling: false,
    });

    api.get = async (url) => {
      if (url === "settings/number-preview") {
        return { data: { number: "BILL-100" } };
      }
      if (url === "pos-bills/held") {
        return { data: [sampleHeldBill] };
      }
      if (url === "pos-bills") {
        return { data: [{ id: 1, invoiceNumber: "INV-1" }] };
      }

      return { data: [] };
    };
  });

  it("should add a product to the bill and update items", () => {
    usePosBillingStore.getState().addProduct(sampleProduct);

    const { formData } = usePosBillingStore.getState();
    strictEqual(formData.items.length, 1);
    strictEqual(formData.items[0].productId, 1);
    strictEqual(formData.items[0].quantity, 1);
  });

  it("should update item field and clear the item error", () => {
    usePosBillingStore.getState().addProduct(sampleProduct);
    usePosBillingStore.setState({ errors: { "items.0.quantity": "Quantity must be at least 1" } });

    usePosBillingStore.getState().setItemField(0, "quantity", "3");
    const { formData, errors } = usePosBillingStore.getState();

    strictEqual(formData.items[0].quantity, "3");
    strictEqual(errors["items.0.quantity"], "");
  });

  it("should remove an item from the bill", () => {
    usePosBillingStore.getState().addProduct(sampleProduct);
    usePosBillingStore.getState().removeItem(0);

    strictEqual(usePosBillingStore.getState().formData.items.length, 0);
  });

  it("should validate required bill fields and item list", () => {
    const isValid = usePosBillingStore.getState().validate();
    const { errors } = usePosBillingStore.getState();

    strictEqual(isValid, false);
    strictEqual(errors.warehouseId, "Warehouse is required");
    strictEqual(errors.items, "Add at least one product");
  });

  it("should fetch next bill number", async () => {
    await usePosBillingStore.getState().fetchNextBillNumber();
    strictEqual(usePosBillingStore.getState().nextBillNumber, "BILL-100");
  });

  it("should fetch held bills and bills", async () => {
    await usePosBillingStore.getState().fetchHeldBills();
    strictEqual(usePosBillingStore.getState().heldBills.length, 1);
    strictEqual(usePosBillingStore.getState().loadingHeldBills, false);

    await usePosBillingStore.getState().fetchBills();
    strictEqual(usePosBillingStore.getState().bills.length, 1);
    strictEqual(usePosBillingStore.getState().loadingBills, false);
  });

  it("should load a held bill into the form", () => {
    usePosBillingStore.getState().loadHeldBill(sampleHeldBill);
    const { formData } = usePosBillingStore.getState();

    strictEqual(formData.heldBillId, sampleHeldBill.id);
    strictEqual(formData.invoiceNumber, sampleHeldBill.invoiceNumber);
    strictEqual(formData.warehouseId, sampleHeldBill.items[0].warehouseId || "");
    strictEqual(formData.items.length, 1);
  });
});
