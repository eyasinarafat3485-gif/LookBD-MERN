import { useEffect, useState } from 'react';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService, type AdminUserRecord } from '../../services/adminService.ts';
import { extractApiError } from '../../utils/formatters.ts';

export function AdminUsersPage() {
  const { showToast } = useUI();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void adminService
      .getUsers(1)
      .then((res) => setUsers(res.users))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleActive = async (user: AdminUserRecord) => {
    try {
      const updated = await adminService.updateUser(user.id, {
        isActive: !user.isActive,
      });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      showToast('User status updated', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update user'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-lg sm:text-2xl font-heading font-bold text-ink whitespace-nowrap">
        Customers & Users
      </h1>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading users...</p>
      ) : users.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-ink-muted">
          No users found.
        </div>
      ) : (
        <>

          {/* 1. Mobile Compact List Card View */}
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 md:hidden">
            {users.map((u) => (
              <div
                key={u.id}
                className="px-3.5 py-3 flex items-center justify-between gap-2.5"
              >
                {/* Left: Name, Role & Email */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-sm text-slate-900 truncate">
                      {u.name}
                    </p>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted truncate mt-0.5">
                    {u.email}
                  </p>
                </div>

                {/* Right: Compact Status + Action */}
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${u.isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                      }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${u.isActive ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                    />
                    {u.isActive ? 'Active' : 'Suspended'}
                  </span>

                  <button
                    type="button"
                    onClick={() => void handleToggleActive(u)}
                    className={`px-2 py-1 text-[11px] font-semibold border rounded transition-colors ${u.isActive
                      ? 'border-red-200 text-red-600 hover:bg-red-50'
                      : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                  >
                    {u.isActive ? 'Suspend' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 2. Desktop & Tablet Table View */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface-soft border-b border-slate-200 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold">{u.name}</td>
                    <td className="px-4 py-3 text-ink-muted">{u.email}</td>
                    <td className="px-4 py-3 uppercase text-xs font-bold">{u.role}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded ${u.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                          }`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(u)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}