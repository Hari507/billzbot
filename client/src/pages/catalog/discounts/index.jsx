import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  IndianRupee,
  Percent,
  Search,
  Trash,
} from "lucide-react";
import Modal from "@/components/Modal";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useDiscountStore } from "@/store/useDiscountStore";
import Form from "./Form";
import { useConfirm } from "@/components/AlertProvider";

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function DiscountValue({ item }) {
  const isPercentage = item.discountType === "PERCENTAGE";
  const Icon = isPercentage ? Percent : IndianRupee;

  return (
    <span className="relative inline-flex items-center">
      {item.discountValue}
      <Icon aria-hidden="true" className="mr-1 size-4 text-gray-400" />
    </span>
  );
}

export default function DiscountsPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("discounts.create");
  const canUpdate = can("discounts.update");
  const canDelete = can("discounts.delete");

  const data = useDiscountStore((state) => state.data || []);
  const search = useDiscountStore((state) => state.search);
  const page = useDiscountStore((state) => state.page);
  const limit = useDiscountStore((state) => state.limit);
  const total = useDiscountStore((state) => state.total);
  const totalPages = useDiscountStore((state) => state.totalPages);
  const setSearch = useDiscountStore((state) => state.setSearch);
  const setPage = useDiscountStore((state) => state.setPage);
  const fetchDiscounts = useDiscountStore((state) => state.fetchDiscounts);
  const formData = useDiscountStore((state) => state.formData);
  const setFormData = useDiscountStore((state) => state.setFormData);
  const errors = useDiscountStore((state) => state.errors);
  const setField = useDiscountStore((state) => state.setField);
  const validate = useDiscountStore((state) => state.validate);
  const resetForm = useDiscountStore((state) => state.resetForm);
  const createDiscount = useDiscountStore((state) => state.createDiscount);
  const editDiscount = useDiscountStore((state) => state.editDiscount);
  const deleteDiscount = useDiscountStore((state) => state.deleteDiscount);

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (discount) => {
    setFormData(discount);
    setEditingId(discount.id);
    formModal.current.open();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setField(
      name,
      name === "code"
        ? value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase()
        : value,
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const result = editingId
      ? await editDiscount(editingId)
      : await createDiscount();

    if (result) {
      setEditingId(null);
      formModal.current.close();
    }
  };

  const handleCancel = () => {
    resetForm();
    formModal.current.close();
  };

  const handleDelete = async (id) => {
    if (!(await confirmAction("Are you sure you want to delete this discount?"))) {
      return;
    }

    await deleteDiscount(id);
  };

  useEffect(() => {
    fetchDiscounts();
  }, [fetchDiscounts]);

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <div className="rounded-sm border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 rounded-sm border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={20} />
            </span>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {canCreate && <button
            type="button"
            onClick={handleCreateClick}
            className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
          >
            Create
          </button>}
        </div>

        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center">
              <p className="text-sm text-gray-500">No discounts yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Name</th>

                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">Validity</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-32 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {data.map((item) => (
                  <tr className="hover:bg-gray-50" key={item.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {item.code}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{item.name}</td>

                    <td className="px-4 py-3 text-gray-600">
                      <DiscountValue item={item} />
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(item.validFrom)} - {formatDate(item.validTo)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-medium",
                          item.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700",
                        )}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {canUpdate && <button
                        type="button"
                        className="rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleEditClick(item)}
                      >
                        <FilePenLine size={20} color="orange" />
                      </button>}
                      {canDelete && <button
                        type="button"
                        className="ml-4 rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash size={20} color="red" />
                      </button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {showingStart} to {showingEnd} of {total} results
          </p>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft />
            </button>

            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;

              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  className={`rounded-sm px-3 py-2 text-sm font-medium ${
                    page === pageNumber
                      ? "bg-gray-700 text-white"
                      : "border border-gray-300 text-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page === totalPages || totalPages === 0}
              onClick={() => setPage(page + 1)}
              className="rounded-sm border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>

      <Modal
        ref={formModal}
        title={editingId ? "Edit Discount" : "Create Discount"}
        size="max-w-4xl"
      >
        <Form
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          handleCancel={handleCancel}
          formData={formData}
          errors={errors}
        />
      </Modal>
    </>
  );
}
