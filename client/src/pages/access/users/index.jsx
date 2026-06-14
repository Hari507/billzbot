import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FilePenLine,
  Mail,
  Search,
  Trash,
  UserRound,
} from "lucide-react";
import Modal from "@/components/Modal";
import SelectBox from "@/components/SelectBox";
import { cn } from "@/lib/utils";
import { useAccessUserStore } from "@/store/useAccessUserStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useRoleStore } from "@/store/useRoleStore";
import { useConfirm } from "@/components/AlertProvider";

function ErrorText({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-sm text-red-600">{message}</p>;
}

function UserForm({
  errors,
  formData,
  handleCancel,
  handleChange,
  handleSubmit,
  isEditing,
  roles,
  submitError,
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
          <input id="name" name="name" value={formData.name} onChange={handleChange} maxLength={120} placeholder="Priya Sharma" className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          <ErrorText message={errors.name} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
          <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="priya@example.com" className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
          <ErrorText message={errors.email} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {!isEditing && (
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">Password</label>
            <input id="password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="At least 6 characters" className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
            <ErrorText message={errors.password} />
          </div>
        )}
        <SelectBox
          error={errors.roleId}
          label="Role"
          name="roleId"
          value={formData.roleId}
          onChange={handleChange}
          options={[
            { value: "", label: "No role" },
            ...roles.map((role) => ({ value: role.id, label: role.name })),
          ]}
          placeholder="No role"
          searchPlaceholder="Search roles..."
        />
        <SelectBox
          error={errors.status}
          label="Status"
          name="status"
          value={formData.status}
          onChange={handleChange}
          options={[
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
          placeholder="Select status"
          searchPlaceholder="Search status..."
        />
      </div>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={handleCancel} className="rounded-sm border border-gray-300 px-4 py-2 text-sm">Cancel</button>
        <button type="submit" className="rounded-sm bg-gray-600 px-4 py-2 text-sm text-white">Save</button>
      </div>
    </form>
  );
}

export default function UsersPage() {
  const confirmAction = useConfirm();
  const formModal = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [roles, setRoles] = useState([]);
  const store = useAccessUserStore();
  const can = useAuthStore((state) => state.hasPermission);
  const fetchRoleOptions = useRoleStore((state) => state.fetchRoleOptions);
  const { data, error, errors, formData, limit, page, search, total, totalPages } = store;
  const canCreate = can("users.create");
  const canUpdate = can("users.update");
  const canDelete = can("users.delete");

  useEffect(() => {
    store.fetchUsers();
    fetchRoleOptions().then(setRoles).catch(() => setRoles([]));
  }, [fetchRoleOptions, store.fetchUsers]);

  const handleCreate = () => {
    store.resetForm();
    setEditingId(null);
    formModal.current.open();
  };

  const handleEdit = (user) => {
    store.setFormData(user);
    setEditingId(user.id);
    formModal.current.open();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const isEditing = Boolean(editingId);
    if (!store.validate({ isEditing })) return;
    const result = isEditing ? await store.editUser(editingId) : await store.createUser();
    if (result) formModal.current.close();
  };

  const handleDelete = async (user) => {
    if (!(await confirmAction(`Delete user "${user.email}"?`))) return;
    await store.deleteUser(user.id);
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
            <div className="flex min-h-40 items-center justify-center text-sm text-gray-500">No users yet.</div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Roles</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="w-32 px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.map((user) => (
                  <tr className="hover:bg-gray-50" key={user.id}>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <span className="inline-flex items-center gap-2">
                        <UserRound size={16} className="text-gray-400" />
                        {user.name}
                        {user.isProtected && (
                          <span className="rounded-sm bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                            Main admin
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <span className="inline-flex items-center gap-2"><Mail size={16} className="text-gray-400" />{user.email}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {user.roles?.length ? user.roles.map((role) => role.name).join(", ") : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-sm px-2 py-1 text-xs font-medium", user.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {!user.isProtected && canUpdate && <button type="button" onClick={() => handleEdit(user)} className="text-orange-600 hover:text-orange-700"><FilePenLine size={20} /></button>}
                      {!user.isProtected && canDelete && <button type="button" onClick={() => handleDelete(user)} className="ml-4 text-red-600 hover:text-red-700"><Trash size={20} /></button>}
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
      <Modal ref={formModal} title={editingId ? "Edit User" : "Create User"} size="max-w-3xl">
        <UserForm
          errors={errors}
          formData={formData}
          handleCancel={() => formModal.current.close()}
          handleChange={(event) => store.setField(event.target.name, event.target.value)}
          handleSubmit={handleSubmit}
          isEditing={Boolean(editingId)}
          roles={roles}
          submitError={error}
        />
      </Modal>
    </>
  );
}
