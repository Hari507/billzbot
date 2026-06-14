/* eslint-disable react-refresh/only-export-components */
import { useEffect, useMemo, useState } from "react";
import api from "@/api/axiosInstance";
import SelectBox from "@/components/SelectBox";
import { cn } from "@/lib/utils";

export const fieldClass = (hasError) =>
  cn(
    "w-full rounded-sm border px-3 py-2 text-sm outline-none focus:ring-2",
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
      : "border-gray-300 focus:border-blue-500 focus:ring-blue-500/20",
  );

export function ErrorText({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-600">{message}</p>;
}

export function TextField({
  error,
  label,
  maxLength,
  min,
  name,
  onChange,
  placeholder,
  type = "text",
  value,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        maxLength={maxLength}
        min={min}
        onChange={onChange}
        placeholder={placeholder}
        className={fieldClass(error)}
      />
      <ErrorText message={error} />
    </div>
  );
}

export function NumberField({
  error,
  label,
  min = "0",
  name,
  onChange,
  placeholder,
  value,
}) {
  return (
    <TextField
      error={error}
      label={label}
      name={name}
      type="number"
      value={value}
      min={min}
      onChange={onChange}
      placeholder={placeholder}
    />
  );
}

export function TextAreaField({ error, label, name, onChange, placeholder, value }) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        className={cn(fieldClass(error), "resize-none")}
      />
      <ErrorText message={error} />
    </div>
  );
}

export function SelectField({
  error,
  label,
  name,
  onChange,
  options,
  placeholder = "Select",
  value,
}) {
  const selectOptions = [{ value: "", label: placeholder }, ...options];

  return (
    <SelectBox
      error={error}
      label={label}
      name={name}
      onChange={onChange}
      options={selectOptions}
      placeholder={placeholder}
      searchPlaceholder={`Search ${label.toLowerCase()}...`}
      value={value}
    />
  );
}

export function useInventoryOptions({ includeSerials = false } = {}) {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [serials, setSerials] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function fetchOptions() {
      const requests = [
        api.get("products", {
          params: { page: 1, limit: 1000, activeOnly: true },
        }),
        api.get("warehouses", {
          params: { page: 1, limit: 1000, activeOnly: true },
        }),
        api.get("product-batches", { params: { page: 1, limit: 1000 } }),
      ];

      if (includeSerials) {
        requests.push(
          api.get("serialized-items", { params: { page: 1, limit: 1000 } }),
        );
      }

      const [productsResponse, warehousesResponse, batchesResponse, serialsResponse] =
        await Promise.all(requests);

      if (!isMounted) return;
      setProducts(productsResponse.data?.data || []);
      setWarehouses(warehousesResponse.data?.data || []);
      setBatches(batchesResponse.data?.data || []);
      setSerials(serialsResponse?.data?.data || []);
    }

    fetchOptions().catch(() => {
      if (!isMounted) return;
      setProducts([]);
      setWarehouses([]);
      setBatches([]);
      setSerials([]);
    });

    return () => {
      isMounted = false;
    };
  }, [includeSerials]);

  return useMemo(
    () => ({
      productOptions: products.map((product) => ({
        value: product.id,
        label: `${product.sku || product.id} - ${product.name}`,
        costPrice: product.costPrice,
        mrp: product.mrp,
        sellingPrice: product.sellingPrice,
        taxRate: product.taxRate,
      })),
      productsById: products.reduce(
        (acc, product) => ({ ...acc, [product.id]: product }),
        {},
      ),
      warehouseOptions: warehouses.map((warehouse) => ({
        value: warehouse.id,
        label: `${warehouse.code || warehouse.id} - ${warehouse.name}`,
      })),
      batchOptions: batches.map((batch) => ({
        value: batch.id,
        label: batch.expiryDate
          ? `${batch.batchNumber} - exp ${batch.expiryDate}`
          : batch.batchNumber,
        batchNumber: batch.batchNumber,
        expiryDate: batch.expiryDate,
        productId: batch.productId,
      })),
      serialOptions: serials.map((serial) => ({
        value: serial.id,
        label: serial.serialNumber,
      })),
    }),
    [batches, products, serials, warehouses],
  );
}

export function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
