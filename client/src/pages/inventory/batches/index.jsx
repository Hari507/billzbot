import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FilePenLine, Search, Trash } from "lucide-react";
import Modal from "@/components/Modal";
import { useAuthStore } from "@/store/useAuthStore";
import { useProductBatchStore } from "@/store/useProductBatchStore";
import { formatDate } from "../sharedFields";
import Form from "./Form";
import { useConfirm } from "@/components/AlertProvider";

function EmptyValue() {
  return <span className="text-gray-400">-</span>;
}

export default function ProductBatchesPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("product-batches.create");
  const canUpdate = can("product-batches.update");
  const canDelete = can("product-batches.delete");

  const data = useProductBatchStore((state) => state.data || []);
  const search = useProductBatchStore((state) => state.search);
  const page = useProductBatchStore((state) => state.page);
  const limit = useProductBatchStore((state) => state.limit);
  const total = useProductBatchStore((state) => state.total);
  const totalPages = useProductBatchStore((state) => state.totalPages);
  const setSearch = useProductBatchStore((state) => state.setSearch);
  const setPage = useProductBatchStore((state) => state.setPage);
  const fetchProductBatches = useProductBatchStore(
    (state) => state.fetchProductBatches,
  );
  const formData = useProductBatchStore((state) => state.formData);
  const submitError = useProductBatchStore((state) => state.error);
  const setFormData = useProductBatchStore((state) => state.setFormData);
  const errors = useProductBatchStore((state) => state.errors);
  const setField = useProductBatchStore((state) => state.setField);
  const validate = useProductBatchStore((state) => state.validate);
  const resetForm = useProductBatchStore((state) => state.resetForm);
  const createProductBatch = useProductBatchStore(
    (state) => state.createProductBatch,
  );
  const editProductBatch = useProductBatchStore(
    (state) => state.editProductBatch,
  );
  const deleteProductBatch = useProductBatchStore(
    (state) => state.deleteProductBatch,
  );

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (batch) => {
    setFormData(batch);
    setEditingId(batch.id);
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
      ? await editProductBatch(editingId)
      : await createProductBatch();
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
    if (!(await confirmAction("Are you sure you want to delete this batch?"))) return;
    await deleteProductBatch(id);
  };

  useEffect(() => {
    fetchProductBatches();
  }, [fetchProductBatches]);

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
              <p className="text-sm text-gray-500">No batches yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Batch</th>
                  <th className="px-4 py-3 font-medium">Product ID</th>
                  <th className="px-4 py-3 font-medium">Barcode</th>
                  <th className="px-4 py-3 font-medium">Manufacture</th>
                  <th className="px-4 py-3 font-medium">Expiry</th>
                  <th className="w-32 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((batch) => (
                  <tr className="hover:bg-gray-50" key={batch.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {batch.batchNumber}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {batch.productId}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {batch.batchBarcode || <EmptyValue />}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(batch.manufactureDate)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {formatDate(batch.expiryDate)}
                    </td>
                    <td className="px-4 py-3">
                      {canUpdate && <button
                        type="button"
                        className="rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleEditClick(batch)}
                      >
                        <FilePenLine size={20} color="orange" />
                      </button>}
                      {canDelete && <button
                        type="button"
                        className="ml-4 rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleDelete(batch.id)}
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
        title={editingId ? "Edit Batch" : "Create Batch"}
        size="max-w-4xl"
      >
        <Form
          errors={errors}
          formData={formData}
          handleCancel={handleCancel}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          submitError={submitError}
        />
      </Modal>
    </>
  );
}
