import { useEffect, useMemo, useState } from "react";
import { IndianRupee, Percent } from "lucide-react";
import api from "@/api/axiosInstance";
import { cn, generateSku } from "@/lib/utils";
import ToggleField from "@/components/Toggle";
import SelectBox from "@/components/SelectBox";

const fieldClass = (hasError) =>
  cn(
    "w-full rounded-sm border px-3 py-2 text-sm outline-none focus:ring-2",
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
      : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20",
  );

function ErrorText({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-600">{message}</p>;
}

function IconNumberField({
  error,
  icon: Icon,
  id,
  label,
  name,
  onChange,
  value,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <div className="relative">
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
        />
        <input
          id={id}
          name={name}
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={onChange}
          className={cn(fieldClass(error), "pl-9")}
        />
      </div>
      <ErrorText message={error} />
    </div>
  );
}

function codeFromLabel(label, fallback) {
  return (
    label
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 3)
      .toUpperCase() || fallback
  );
}

const Form = ({
  handleSubmit,
  handleCancel,
  handleChange,
  formData,
  errors,
  isEditing = false,
}) => {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [units, setUnits] = useState([]);
  const [categorySearch, setCategorySearch] = useState("");
  const [brandSearch, setBrandSearch] = useState("");
  const [unitSearch, setUnitSearch] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchOptions() {
      const [categoriesResponse, brandsResponse, unitsResponse] =
        await Promise.all([
          api.get("categories", {
            params: { page: 1, limit: 1000, activeOnly: true },
          }),
          api.get("brands", {
            params: { page: 1, limit: 1000, activeOnly: true },
          }),
          api.get("units", {
            params: { page: 1, limit: 1000, activeOnly: true },
          }),
        ]);

      if (!isMounted) return;
      setCategories(categoriesResponse.data?.data || []);
      setBrands(brandsResponse.data?.data || []);
      setUnits(unitsResponse.data?.data || []);
    }

    fetchOptions().catch(() => {
      if (!isMounted) return;
      setCategories([]);
      setBrands([]);
      setUnits([]);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!formData.categoryId && categories.length > 0) {
      handleChange({
        target: { name: "categoryId", value: String(categories[0].id) },
      });
    }
  }, [categories, formData.categoryId, handleChange]);

  useEffect(() => {
    if (!formData.brandId && brands.length > 0) {
      handleChange({
        target: { name: "brandId", value: String(brands[0].id) },
      });
    }
  }, [brands, formData.brandId, handleChange]);

  useEffect(() => {
    if (!formData.unitId && units.length > 0) {
      handleChange({ target: { name: "unitId", value: String(units[0].id) } });
    }
  }, [units, formData.unitId, handleChange]);

  const categoryOptions = useMemo(
    () =>
      categories.map((category) => ({
        value: category.id,
        label: category.name,
      })),
    [categories],
  );
  const brandOptions = useMemo(
    () =>
      brands.map((brand) => ({
        value: brand.id,
        label: brand.name,
      })),
    [brands],
  );
  const unitOptions = useMemo(
    () =>
      units.map((unit) => ({
        value: unit.id,
        label: `${unit.name}`,
      })),
    [units],
  );
  const selectedCategory = useMemo(
    () =>
      categoryOptions.find(
        (option) => String(option.value) === String(formData.categoryId),
      ),
    [categoryOptions, formData.categoryId],
  );
  const selectedBrand = useMemo(
    () =>
      brandOptions.find(
        (option) => String(option.value) === String(formData.brandId),
      ),
    [brandOptions, formData.brandId],
  );

  const updateSku = (
    categoryOption = selectedCategory,
    brandOption = selectedBrand,
  ) => {
    if (isEditing) return;

    handleChange({
      target: {
        name: "sku",
        value: generateSku(
          codeFromLabel(categoryOption?.label || "", "GEN"),
          codeFromLabel(brandOption?.label || "", "BRD"),
        ),
      },
    });
  };

  const handleCategorySelect = (option) => {
    handleChange({
      target: { name: "categoryId", value: String(option.value) },
    });
    updateSku(option, selectedBrand);
  };

  const handleBrandSelect = (option) => {
    handleChange({ target: { name: "brandId", value: String(option.value) } });
    updateSku(selectedCategory, option);
  };

  useEffect(() => {
    if (!isEditing && selectedCategory && selectedBrand) {
      updateSku(selectedCategory, selectedBrand);
    }
  }, [isEditing, selectedCategory, selectedBrand]);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectBox
          error={errors.categoryId}
          label="Category"
          name="categoryId"
          onChange={handleChange}
          options={categoryOptions}
          placeholder="Select category"
          search={categorySearch}
          searchPlaceholder="Search categories..."
          setSearch={setCategorySearch}
          value={formData.categoryId}
          onSelect={handleCategorySelect}
        />

        <SelectBox
          error={errors.brandId}
          label="Brand"
          name="brandId"
          onChange={handleChange}
          options={brandOptions}
          placeholder="Select brand"
          search={brandSearch}
          searchPlaceholder="Search brands..."
          setSearch={setBrandSearch}
          value={formData.brandId}
          onSelect={handleBrandSelect}
        />

        <SelectBox
          error={errors.unitId}
          label="Unit"
          name="unitId"
          onChange={handleChange}
          options={unitOptions}
          placeholder="Select unit"
          search={unitSearch}
          searchPlaceholder="Search units..."
          setSearch={setUnitSearch}
          value={formData.unitId}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sku"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            SKU
          </label>
          <input
            id="sku"
            name="sku"
            type="text"
            value={formData.sku}
            readOnly
            placeholder="Generated automatically"
            className={cn(
              fieldClass(errors.sku),
              "cursor-not-allowed bg-gray-100 font-mono text-gray-700",
            )}
          />
          <ErrorText message={errors.sku} />
        </div>

        <div>
          <label
            htmlFor="barcode"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Barcode
          </label>
          <input
            id="barcode"
            name="barcode"
            type="text"
            value={formData.barcode}
            readOnly
            placeholder="Generated automatically"
            className={cn(
              fieldClass(errors.barcode),
              "cursor-not-allowed bg-gray-100 font-mono text-gray-700",
            )}
          />
          <ErrorText message={errors.barcode} />
        </div>
      </div>

      <div>
        <label
          htmlFor="name"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={formData.name}
          onChange={handleChange}
          placeholder=""
          className={fieldClass(errors.name)}
        />
        <ErrorText message={errors.name} />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder=""
          rows={3}
          className={cn(fieldClass(errors.description), "resize-none")}
        />
        <ErrorText message={errors.description} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <IconNumberField
          error={errors.costPrice}
          icon={IndianRupee}
          id="costPrice"
          label="Cost Price"
          name="costPrice"
          value={formData.costPrice}
          onChange={handleChange}
        />

        <IconNumberField
          error={errors.mrp}
          icon={IndianRupee}
          id="mrp"
          label="MRP"
          name="mrp"
          value={formData.mrp}
          onChange={handleChange}
        />

        <IconNumberField
          error={errors.sellingPrice}
          icon={IndianRupee}
          id="sellingPrice"
          label="Selling Price"
          name="sellingPrice"
          value={formData.sellingPrice}
          onChange={handleChange}
        />

        <IconNumberField
          error={errors.taxRate}
          icon={Percent}
          id="taxRate"
          label="Tax Rate"
          name="taxRate"
          value={formData.taxRate}
          onChange={handleChange}
        />
      </div>

      {/* <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reorderLevel"
            className="mb-1 block text-sm font-medium text-gray-700"
          >
            Reorder Level
          </label>
          <input
            id="reorderLevel"
            name="reorderLevel"
            type="number"
            min="0"
            step="1"
            value={formData.reorderLevel}
            onChange={handleChange}
            className={fieldClass(errors.reorderLevel)}
          />
          <ErrorText message={errors.reorderLevel} />
        </div>
      </div> */}

      <div className="grid gap-3 sm:grid-cols-2">
        <ToggleField
          label="Serialized"
          name="isSerialized"
          checked={Boolean(formData.isSerialized)}
          onChange={handleChange}
        />
        <ToggleField
          label="Active"
          name="isActive"
          checked={Boolean(formData.isActive)}
          onChange={handleChange}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-sm border border-gray-300 px-4 py-2 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
        >
          Save
        </button>
      </div>
    </form>
  );
};

export default Form;
