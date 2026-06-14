import { useState, useEffect, useRef } from "react";
import Modal from "@/components/Modal";
import Form from "./Form";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Trash,
  FilePenLine,
} from "lucide-react";
import { useConfirm } from "@/components/AlertProvider";

export default function Example() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("categories.create");
  const canUpdate = can("categories.update");
  const canDelete = can("categories.delete");
  const data = useCategoryStore((state) => state.data || []);

  const search = useCategoryStore((state) => state.search);
  const page = useCategoryStore((state) => state.page);
  const limit = useCategoryStore((state) => state.limit);
  const total = useCategoryStore((state) => state.total);
  const totalPages = useCategoryStore((state) => state.totalPages);

  const setSearch = useCategoryStore((state) => state.setSearch);
  const setPage = useCategoryStore((state) => state.setPage);

  const fetchCategories = useCategoryStore((state) => state.fetchCategories);
  const formData = useCategoryStore((state) => state.formData);
  const setFormData = useCategoryStore((state) => state.setFormData);
  const errors = useCategoryStore((state) => state.errors);
  const setField = useCategoryStore((state) => state.setField);
  const validate = useCategoryStore((state) => state.validate);
  const resetForm = useCategoryStore((state) => state.resetForm);
  const createCategory = useCategoryStore((state) => state.createCategory);
  const editCategory = useCategoryStore((state) => state.editCategory);
  const deleteCategory = useCategoryStore((state) => state.deleteCategory);

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (category) => {
    setFormData(category);
    setEditingId(category.id);
    formModal.current.open();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingId) {
      const result = await editCategory(editingId);
      if (result) {
        formModal.current.close();
      }
    } else {
      const result = await createCategory();
      if (result) {
        formModal.current.close();
      }
    }

    setEditingId(null);
    formModal.current.close();
  };

  const handleCancel = () => {
    resetForm();
    formModal.current.close();
  };

  const handleDelete = async (id) => {
    const isConfirmed = await confirmAction(
      "Are you sure you want to delete this category?",
    );

    if (!isConfirmed) return;
    await deleteCategory(id);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <div className="rounded-sm border border-gray-200 bg-white">
        {/* <!-- Header --> */}
        <div className="flex rounded-sm flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          {/* <!-- Left Search --> */}
          <div className="relative w-full sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={20} />
            </span>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* <!-- Right Create Button --> */}
          {canCreate && <button
            type="button"
            onClick={() => handleCreateClick()}
            className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
          >
            Create
          </button>}
        </div>

        {/* <!-- Table --> */}
        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center ">
              <p className="text-sm text-gray-500">No categories yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium w-32">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {data.map((item) => (
                  <tr className="hover:bg-gray-50" key={item.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.description}
                    </td>

                    <td className="px-4 py-3 w-32">
                      <span
                        className={cn(
                          "rounded-sm  px-2 py-1 text-xs font-medium",
                          item.isActive
                            ? "text-green-700 bg-green-100"
                            : "dark:text-red-700 bg-red-100",
                        )}
                      >
                        {item.isActive ? "Active" : "Soft Deleted"}
                      </span>
                    </td>

                    <td className="px-4 py-3 ">
                      {canUpdate && <button
                        className="rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700"
                        onClick={() => handleEditClick(item)}
                      >
                        <FilePenLine size={20} color="orange" />
                      </button>}
                      {canDelete && <button
                        className="rounded-sm text-sm font-medium text-blue-600 hover:text-blue-700 ml-4"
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

        {/* <!-- Footer --> */}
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
        title={editingId ? "Edit Category" : "Create Category"}
        ref={formModal}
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
