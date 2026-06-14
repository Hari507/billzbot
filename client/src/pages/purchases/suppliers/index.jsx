import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  Mail,
  Phone,
  Search,
  Trash,
} from "lucide-react";
import Modal from "@/components/Modal";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useSupplierStore } from "@/store/useSupplierStore";
import Form from "./Form";
import { useConfirm } from "@/components/AlertProvider";

function EmptyValue() {
  return <span className="text-gray-400">-</span>;
}

export default function SuppliersPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("suppliers.create");
  const canUpdate = can("suppliers.update");
  const canDelete = can("suppliers.delete");

  const data = useSupplierStore((state) => state.data || []);
  const search = useSupplierStore((state) => state.search);
  const page = useSupplierStore((state) => state.page);
  const limit = useSupplierStore((state) => state.limit);
  const total = useSupplierStore((state) => state.total);
  const totalPages = useSupplierStore((state) => state.totalPages);
  const setSearch = useSupplierStore((state) => state.setSearch);
  const setPage = useSupplierStore((state) => state.setPage);
  const fetchSuppliers = useSupplierStore((state) => state.fetchSuppliers);
  const formData = useSupplierStore((state) => state.formData);
  const setFormData = useSupplierStore((state) => state.setFormData);
  const errors = useSupplierStore((state) => state.errors);
  const setField = useSupplierStore((state) => state.setField);
  const validate = useSupplierStore((state) => state.validate);
  const resetForm = useSupplierStore((state) => state.resetForm);
  const createSupplier = useSupplierStore((state) => state.createSupplier);
  const editSupplier = useSupplierStore((state) => state.editSupplier);
  const deleteSupplier = useSupplierStore((state) => state.deleteSupplier);

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (supplier) => {
    setFormData(supplier);
    setEditingId(supplier.id);
    formModal.current.open();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setField(name, value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const result = editingId
      ? await editSupplier(editingId)
      : await createSupplier();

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
    if (!(await confirmAction("Are you sure you want to delete this supplier?"))) {
      return;
    }

    await deleteSupplier(id);
  };

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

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
              <p className="text-sm text-gray-500">No suppliers yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Supplier</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Tax Number</th>
                  <th className="px-4 py-3 font-medium">Address</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-32 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {data.map((supplier) => (
                  <tr className="hover:bg-gray-50" key={supplier.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">
                        {supplier.companyName || <EmptyValue />}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {supplier.contactName || <EmptyValue />}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Mail
                            aria-hidden="true"
                            className="size-4 text-gray-400"
                          />
                          {supplier.email || <EmptyValue />}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone
                            aria-hidden="true"
                            className="size-4 text-gray-400"
                          />
                          {supplier.phone || <EmptyValue />}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-gray-600">
                      {supplier.taxNumber || <EmptyValue />}
                    </td>

                    <td className="max-w-sm px-4 py-3 text-gray-600">
                      <div className="line-clamp-2">
                        {supplier.address || <EmptyValue />}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-medium",
                          supplier.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700",
                        )}
                      >
                        {supplier.status === "ACTIVE" ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      {canUpdate && <button
                        type="button"
                        className="rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleEditClick(supplier)}
                      >
                        <FilePenLine size={20} color="orange" />
                      </button>}
                      {canDelete && <button
                        type="button"
                        className="ml-4 rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleDelete(supplier.id)}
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
        title={editingId ? "Edit Supplier" : "Create Supplier"}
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
