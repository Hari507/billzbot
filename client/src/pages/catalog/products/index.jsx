import { useState, useEffect, useRef } from "react";
import Modal from "@/components/Modal";
import Form from "./Form";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useProductStore } from "@/store/useProductStore";
import { ChevronLeft, ChevronRight, Search, IndianRupee } from "lucide-react";
import { StickerSheet } from "@/components/Barcode/BarcodeSticker";
import { useConfirm } from "@/components/AlertProvider";

export default function Example() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const barcodeModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [barcodeProduct, setBarcodeProduct] = useState(null);
  const can = useAuthStore((state) => state.hasPermission);
  const canCreate = can("products.create");
  const canUpdate = can("products.update");
  const canDelete = can("products.delete");
  const data = useProductStore((state) => state.data || []);

  const search = useProductStore((state) => state.search);
  const page = useProductStore((state) => state.page);
  const limit = useProductStore((state) => state.limit);
  const total = useProductStore((state) => state.total);
  const totalPages = useProductStore((state) => state.totalPages);

  const setSearch = useProductStore((state) => state.setSearch);
  const setPage = useProductStore((state) => state.setPage);

  const fetchProducts = useProductStore((state) => state.fetchProducts);
  const formData = useProductStore((state) => state.formData);
  const setFormData = useProductStore((state) => state.setFormData);
  const errors = useProductStore((state) => state.errors);
  const setField = useProductStore((state) => state.setField);
  const validate = useProductStore((state) => state.validate);
  const resetForm = useProductStore((state) => state.resetForm);
  const createProduct = useProductStore((state) => state.createProduct);
  const editProduct = useProductStore((state) => state.editProduct);
  const deleteProduct = useProductStore((state) => state.deleteProduct);

  const handleCreateClick = () => {
    resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEditClick = (product) => {
    setFormData(product);
    setEditingId(product.id);
    formModal.current.open();
  };

  const handleChange = (e) => {
    const { checked, name, type, value } = e.target;
    setField(name, type === "checkbox" ? checked : value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (editingId) {
      const result = await editProduct(editingId);
      if (result) {
        formModal.current.close();
      }
    } else {
      const result = await createProduct();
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
      "Are you sure you want to delete this product?",
    );

    if (!isConfirmed) return;
    await deleteProduct(id);
  };

  const handleBarCodeBtn = (product) => {
    setBarcodeProduct(product);
    barcodeModal.current.open();
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <div className="rounded-sm border border-gray-200 bg-white">
        {/* <!-- Header --> */}
        <div className="flex rounded-sm flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:products-center sm:justify-between">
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
          {canCreate && (
            <button
              type="button"
              onClick={() => handleCreateClick()}
              className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white"
            >
              Create
            </button>
          )}
        </div>

        {/* <!-- Table --> */}
        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 justify-center items-center">
              <p className="text-sm text-gray-500">No products yet.</p>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">MRP</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium ">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {data.map((row) => (
                  <tr className="hover:bg-gray-50" key={row.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {row.name}
                    </td>
                    <td className="px-4 py-3  text-gray-600">{row.sku}</td>
                    <td className="px-4 py-3  text-gray-600">
                      <span className="relative">
                        <IndianRupee
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-gray-400"
                        />
                        <span className="pl-5">{row.mrp}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3  text-gray-600">
                      <span className="relative">
                        <IndianRupee
                          aria-hidden="true"
                          className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-gray-400"
                        />
                        <span className="pl-5">{row.sellingPrice}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 w-32">
                      <span
                        className={cn(
                          "rounded-sm  px-2 py-1 text-xs font-medium",
                          row.isActive
                            ? "text-green-700 bg-green-100"
                            : "dark:text-red-700 bg-red-100",
                        )}
                      >
                        {row.isActive ? "Active" : "Soft Deleted"}
                      </span>
                    </td>

                    <td className="px-4 py-3 ">
                      <button
                        className="rounded-sm border border-gray-300 text-white-700 px-2 py-1 text-sm m-1 transition-colors duration-150 hover:bg-gray-100 hover:border-gray-400"
                        onClick={() => handleBarCodeBtn(row)}
                      >
                        Barcode
                      </button>
                      <button className="rounded-sm border border-sky-300 text-sky-700 px-2 py-1 text-sm m-1 transition-colors duration-150 hover:bg-sky-50 hover:border-sky-400">
                        View
                      </button>

                      {canUpdate && (
                        <button
                          className="rounded-sm border border-orange-300 text-orange-700 px-2 py-1 text-sm m-1 transition-colors duration-150 hover:bg-orange-50 hover:border-orange-400"
                          onClick={() => handleEditClick(row)}
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          className="rounded-sm border border-red-300 text-red-700 px-2 py-1 text-sm m-1 transition-colors duration-150 hover:bg-red-50 hover:border-red-400"
                          onClick={() => handleDelete(row.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* <!-- Footer --> */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:products-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {showingStart} to {showingEnd} of {total} results
          </p>

          <div className="flex products-center justify-end gap-2">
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
        title={editingId ? "Edit Product" : "Create Product"}
        size={"max-w-5xl "}
      >
        <Form
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          handleCancel={handleCancel}
          formData={formData}
          errors={errors}
          isEditing={Boolean(editingId)}
        />
      </Modal>
      <Modal
        ref={barcodeModal}
        title={"Barcode"}
        size="max-w-4xl max-h-[90vh] overflow-y-auto"
        onClose={() => setBarcodeProduct(null)}
      >
        <StickerSheet products={barcodeProduct ? [barcodeProduct] : []} />
      </Modal>
    </>
  );
}
