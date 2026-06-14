import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FilePenLine, Search, Trash } from "lucide-react";
import Modal from "@/components/Modal";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useSerializedItemStore } from "@/store/useSerializedItemStore";
import Form from "./Form";
import { useConfirm } from "@/components/AlertProvider";

function EmptyValue() {
  return <span className="text-gray-400">-</span>;
}

function statusClass(status) {
  if (status === "AVAILABLE") return "bg-green-100 text-green-700";
  if (status === "DAMAGED") return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-700";
}

export default function SerializedItemsPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("serialized-items.create");
  const canUpdate = can("serialized-items.update");
  const canDelete = can("serialized-items.delete");

  const data = useSerializedItemStore((state) => state.data || []);
  const search = useSerializedItemStore((state) => state.search);
  const page = useSerializedItemStore((state) => state.page);
  const limit = useSerializedItemStore((state) => state.limit);
  const total = useSerializedItemStore((state) => state.total);
  const totalPages = useSerializedItemStore((state) => state.totalPages);
  const setSearch = useSerializedItemStore((state) => state.setSearch);
  const setPage = useSerializedItemStore((state) => state.setPage);
  const fetchSerializedItems = useSerializedItemStore(
    (state) => state.fetchSerializedItems,
  );
  const formData = useSerializedItemStore((state) => state.formData);
  const setFormData = useSerializedItemStore((state) => state.setFormData);
  const errors = useSerializedItemStore((state) => state.errors);
  const setField = useSerializedItemStore((state) => state.setField);
  const validate = useSerializedItemStore((state) => state.validate);
  const resetForm = useSerializedItemStore((state) => state.resetForm);
  const createSerializedItem = useSerializedItemStore(
    (state) => state.createSerializedItem,
  );
  const editSerializedItem = useSerializedItemStore(
    (state) => state.editSerializedItem,
  );
  const deleteSerializedItem = useSerializedItemStore(
    (state) => state.deleteSerializedItem,
  );

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (item) => {
    setFormData(item);
    setEditingId(item.id);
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
      ? await editSerializedItem(editingId)
      : await createSerializedItem();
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
    if (!(await confirmAction("Are you sure you want to delete this serial?"))) return;
    await deleteSerializedItem(id);
  };

  useEffect(() => {
    fetchSerializedItems();
  }, [fetchSerializedItems]);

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
              <p className="text-sm text-gray-500">No serials yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Serial</th>
                  <th className="px-4 py-3 font-medium">Product ID</th>
                  <th className="px-4 py-3 font-medium">Warehouse ID</th>
                  <th className="px-4 py-3 font-medium">Batch ID</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-32 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((item) => (
                  <tr className="hover:bg-gray-50" key={item.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">
                        {item.serialNumber}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {item.serialBarcode || <EmptyValue />}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.productId}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.warehouseId}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.batchId || <EmptyValue />}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-sm px-2 py-1 text-xs font-medium",
                          statusClass(item.status),
                        )}
                      >
                        {item.status}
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
        title={editingId ? "Edit Serial" : "Create Serial"}
        size="max-w-4xl"
      >
        <Form
          errors={errors}
          formData={formData}
          handleCancel={handleCancel}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
        />
      </Modal>
    </>
  );
}
