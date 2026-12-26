import StatusBadge from '../../../components/StatusBadge';
import type { Paginated } from '../../../components/Pagination';
import type { UserRow } from '../types';

interface UsersTableProps {
    users: Paginated<UserRow>;
    canManage: boolean;
    currentUserId: number | undefined;
    onEdit: (user: UserRow) => void;
    onUnlock: (user: UserRow) => void;
    onDelete: (user: UserRow) => void;
}

export default function UsersTable({ users, canManage, currentUserId, onEdit, onUnlock, onDelete }: UsersTableProps) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="w-12 px-4 py-2.5 text-center">No</th>
                        <th className="px-4 py-2.5">User</th>
                        <th className="px-4 py-2.5">Roles</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5">Last Login</th>
                        {canManage && <th className="px-4 py-2.5 text-right">Aksi</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {users.data.length === 0 ? (
                        <tr>
                            <td colSpan={canManage ? 6 : 5} className="px-4 py-8 text-center text-sm text-slate-400">
                                Tidak ada user ditemukan.
                            </td>
                        </tr>
                    ) : (
                        users.data.map((u, idx) => (
                            <tr key={u.id} className="transition-colors duration-100 hover:bg-slate-50">
                                <td className="px-4 py-2.5 text-center font-mono text-xs tabular-nums text-slate-400">
                                    {(users.from ?? 1) + idx}
                                </td>
                                <td className="px-4 py-2.5">
                                    <div className="font-medium text-slate-900">{u.name}</div>
                                    <div className="font-mono text-xs text-slate-500">{u.email}</div>
                                </td>
                                <td className="px-4 py-2.5">
                                    <div className="flex flex-wrap gap-1">
                                        {u.roles.map((r) => (
                                            <span
                                                key={r.id}
                                                className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700"
                                            >
                                                {r.name}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-4 py-2.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <StatusBadge tone={u.is_active ? 'success' : 'neutral'}>
                                            {u.is_active ? 'Active' : 'Inactive'}
                                        </StatusBadge>
                                        {u.is_locked && (
                                            <StatusBadge tone="danger">Locked ({u.failed_login_attempts})</StatusBadge>
                                        )}
                                        {u.must_change_password && <StatusBadge tone="warning">Reset PW</StatusBadge>}
                                    </div>
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                                    {u.last_login_at ? new Date(u.last_login_at).toLocaleString('id-ID') : '—'}
                                </td>
                                {canManage && (
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="inline-flex items-center gap-1.5">
                                            {u.is_locked && (
                                                <button
                                                    type="button"
                                                    onClick={() => onUnlock(u)}
                                                    className="cursor-pointer rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 transition-colors duration-100 hover:bg-amber-100"
                                                >
                                                    Unlock
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => onEdit(u)}
                                                className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            {currentUserId !== u.id && (
                                                <button
                                                    type="button"
                                                    onClick={() => onDelete(u)}
                                                    className="cursor-pointer rounded border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 transition-colors duration-100 hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
