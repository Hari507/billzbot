import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  Search,
  ShieldCheck,
  Trash,
} from "lucide-react";
import Modal from "@/components/Modal";
import { useAuthStore } from "@/store/useAuthStore";
import { usePermissionStore } from "@/store/usePermissionStore";
import { useRoleStore } from "@/store/useRoleStore";
import { useConfirm } from "@/components/AlertProvider";

function ErrorText({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-600">{message}</p>;
}

function RoleForm({
  errors,
  formData,
  handleCancel,
  handleChange,
  handleSubmit,
  permissions,
  submitError,
  togglePermission,
}) {
  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {submitError && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">Name</label>
          <input id="name" name="name" value={formData.name} onChange={handleChange} maxLength={120} placeholder="manager" className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          <ErrorText message={errors.name} />
        </div>
        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <input id="description" name="description" value={formData.description} onChange={handleChange} maxLength={255} placeholder="Store manager" className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          <ErrorText message={errors.description} />
        </div>
      </div>
      <div className="rounded-sm border border-gray-200 p-4">
        <div className="mb-3 text-sm font-medium text-gray-700">Permissions</div>
        <div className="grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2">
          {permissions.map((permission) => (
            <label key={permission.id} className="flex items-start gap-2 rounded-sm border border-gray-200 p-2 text-sm">
              <input
                type="checkbox"
                checked={formData.permissionIds.includes(Number(permission.id))}
                onChange={() => togglePermission(permission.id)}
                className="mt-1"
              />
              <span>
                <span className="block font-medium text-gray-800">{permission.name}</span>
                <span className="block text-xs text-gray-500">{permission.description || "-"}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={handleCancel} className="rounded-sm border border-gray-300 px-4 py-2 text-sm">Cancel</button>
        <button type="submit" className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white">Save</button>
      </div>
    </form>
  );
}

export default function RolesPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const store = useRoleStore();
  const can = useAuthStore((state) => state.hasPermission);
  const fetchPermissionOptions = usePermissionStore((state) => state.fetchPermissionOptions);
  const { data, error, errors, formData, limit, page, search, total, totalPages } = store;
  const canCreate = can("roles.create");
  const canUpdate = can("roles.update");
  const canDelete = can("roles.delete");

  useEffect(() => {
    store.fetchRoles();
    fetchPermissionOptions().then(setPermissions).catch(() => setPermissions([]));
  }, [fetchPermissionOptions, store.fetchRoles]);

  const handleCreate = () => {
    store.resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEdit = (role) => {
    store.setFormData(role);
    setEditingId(role.id);
    formModal.current.open();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!store.validate()) return;
    const result = editingId ? await store.editRole(editingId) : await store.createRole();
    if (result) formModal.current.close();
  };

  const handleDelete = async (role) => {
    if (!(await confirmAction(`Delete role "${role.name}"?`))) return;
    await store.deleteRole(role.id);
  };

  const showingStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const showingEnd = Math.min(page * limit, total);

  return (
    <>
      <div className="rounded-sm border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(event) => store.setSearch(event.target.value)} placeholder="Search..." className="w-full rounded-sm border border-gray-300 py-2 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          </div>
          {canCreate && <button type="button" onClick={handleCreate} className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white">Create</button>}
        </div>
        {error && <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="overflow-x-auto">
          {data.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center text-sm text-gray-500">No roles yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Description</th>
                  <th className="px-4 py-3 font-medium">Permissions</th>
                  <th className="w-32 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((role) => (
                  <tr className="hover:bg-gray-50" key={role.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-gray-400" />{role.name}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{role.description || "-"}</td>
                    <td className="px-4 py-3 text-gray-600">{role.permissions?.length || 0}</td>
                    <td className="px-4 py-3">
                      {canUpdate && <button type="button" onClick={() => handleEdit(role)} className="text-orange-600 hover:text-orange-700"><FilePenLine size={20} /></button>}
                      {canDelete && <button type="button" onClick={() => handleDelete(role)} className="ml-4 text-red-600 hover:text-red-700"><Trash size={20} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">Showing {showingStart} to {showingEnd} of {total} results</p>
          <div className="flex items-center justify-end gap-2">
            <button type="button" disabled={page === 1} onClick={() => store.setPage(page - 1)} className="rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-700 disabled:opacity-50"><ChevronLeft /></button>
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              return <button type="button" key={pageNumber} onClick={() => store.setPage(pageNumber)} className={`rounded-sm px-3 py-2 text-sm font-medium ${page === pageNumber ? "bg-gray-700 text-white" : "border border-gray-300 text-gray-700"}`}>{pageNumber}</button>;
            })}
            <button type="button" disabled={page === totalPages || totalPages === 0} onClick={() => store.setPage(page + 1)} className="rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-700 disabled:opacity-50"><ChevronRight /></button>
          </div>
        </div>
      </div>
      <Modal ref={formModal} title={editingId ? "Edit Role" : "Create Role"} size="max-w-4xl">
        <RoleForm
          errors={errors}
          formData={formData}
          handleCancel={() => formModal.current.close()}
          handleChange={(event) => store.setField(event.target.name, event.target.value)}
          handleSubmit={handleSubmit}
          permissions={permissions}
          submitError={error}
          togglePermission={store.togglePermission}
        />
      </Modal>
    </>
  );
}
