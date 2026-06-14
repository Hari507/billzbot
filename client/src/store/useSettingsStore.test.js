import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mergeSettings, useSettingsStore } from "./useSettingsStore.js";

describe("useSettingsStore", () => {
  it("sanitizes bill prefix when setting a field", () => {
    useSettingsStore.setState({ data: mergeSettings(), errors: {}, error: null });
    useSettingsStore.getState().setField("billNumber", "prefix", "!pos 01");

    assert.equal(useSettingsStore.getState().data.billNumber.prefix, "POS01");
    assert.equal(useSettingsStore.getState().error, null);
    assert.equal(useSettingsStore.getState().errors["billNumber.prefix"], "");
  });

  it("validates settings and reports multiple field errors", () => {
    const invalidData = mergeSettings();
    invalidData.businessDetails.phoneNumber = "abc";
    invalidData.billNumber.prefix = "";
    invalidData.invoiceNumber.prefix = "";
    invalidData.printing.labelWidthMm = 5;
    invalidData.printing.labelHeightMm = 500;
    invalidData.printing.stickerWidthMm = 5;
    invalidData.printing.stickersPerRow = 0;
    invalidData.printing.dpi = 50;

    useSettingsStore.setState({ data: invalidData, errors: {}, error: null });

    const valid = useSettingsStore.getState().validate();

    assert.equal(valid, false);
    const errors = useSettingsStore.getState().errors;
    assert.equal(typeof errors["businessDetails.phoneNumber"], "string");
    assert.equal(typeof errors["billNumber.prefix"], "string");
    assert.equal(typeof errors["invoiceNumber.prefix"], "string");
    assert.equal(typeof errors["printing.labelWidthMm"], "string");
    assert.equal(typeof errors["printing.labelHeightMm"], "string");
    assert.equal(typeof errors["printing.stickerWidthMm"], "string");
    assert.equal(typeof errors["printing.stickersPerRow"], "string");
    assert.equal(typeof errors["printing.dpi"], "string");
  });
});
