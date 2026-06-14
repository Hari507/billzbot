import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import { useDiscountStore } from "./useDiscountStore.js";
import api from "../api/axiosInstance.js";

describe("useDiscountStore", () => {
  beforeEach(() => {
    useDiscountStore.setState({
      data: [],
      loading: false,
      error: null,
      formData: {
        code: "",
        name: "",
        discountScope: "INVOICE",
        discountType: "PERCENTAGE",
        discountValue: 0,
        minInvoiceAmount: 0,
        maxDiscountAmount: "",
        validFrom: "",
        validTo: "",
        isActive: true,
      },
      errors: {},
      search: "",
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    api.get = async () => ({ data: { data: [], pagination: {} } });
    api.post = async () => ({ data: { success: true } });
    api.put = async () => ({ data: { success: true } });
    api.delete = async () => ({ data: { success: true } });
  });

  it("should validate required discount fields and date ordering", () => {
    const valid = useDiscountStore.getState().validate();
    assert.equal(valid, false);
    const errors = useDiscountStore.getState().errors;
    assert.equal(errors.code, "Code is required");
    assert.equal(errors.name, "Name is required");
    assert.equal(errors.validFrom, "Valid from date is required");
    assert.equal(errors.validTo, "Valid to date is required");
  });

  it("should set form data and normalize date inputs", () => {
    useDiscountStore.getState().setFormData({
      code: " test1 ",
      name: " Discount Test ",
      discountScope: "LINE_ITEM",
      discountType: "FLAT",
      discountValue: "25",
      minInvoiceAmount: "10",
      maxDiscountAmount: "100",
      validFrom: "2026-06-14T00:00:00.000Z",
      validTo: "2026-06-15T00:00:00.000Z",
      isActive: false,
    });

    const formData = useDiscountStore.getState().formData;
    assert.equal(formData.code, " test1 ");
    assert.equal(formData.name, " Discount Test ");
    assert.equal(formData.discountScope, "LINE_ITEM");
    assert.equal(formData.discountType, "FLAT");
    assert.equal(formData.discountValue, "25");
    assert.equal(formData.minInvoiceAmount, "10");
    assert.equal(formData.maxDiscountAmount, "100");
    assert.equal(formData.isActive, false);
    assert.match(formData.validFrom, /^2026-06-14/);
    assert.match(formData.validTo, /^2026-06-15/);
  });

  it("should create a discount and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useDiscountStore.getState().setField("code", "DISC1");
    useDiscountStore.getState().setField("name", "Discount 1");
    useDiscountStore.getState().setField("validFrom", "2026-06-14");
    useDiscountStore.getState().setField("validTo", "2026-06-15");

    const response = await useDiscountStore.getState().createDiscount();
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should edit a discount and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    useDiscountStore.getState().setField("code", "DISC2");
    useDiscountStore.getState().setField("name", "Discount 2");
    useDiscountStore.getState().setField("validFrom", "2026-06-14");
    useDiscountStore.getState().setField("validTo", "2026-06-16");

    const response = await useDiscountStore.getState().editDiscount(77);
    assert.deepEqual(response, { success: true });
    assert.equal(fetchCalled, true);
  });

  it("should delete a discount and refresh data", async () => {
    let fetchCalled = false;
    api.get = async () => {
      fetchCalled = true;
      return { data: { data: [], pagination: {} } };
    };

    const result = await useDiscountStore.getState().deleteDiscount(16);
    assert.equal(result, true);
    assert.equal(fetchCalled, true);
  });
});
