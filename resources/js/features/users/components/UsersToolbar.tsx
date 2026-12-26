import type { useUserFilters } from '../hooks/useUserFilters';
import type { RoleOption } from '../types';

interface UsersToolbarProps {
    filters: ReturnType<typeof useUserFilters>;
    roles: RoleOption[];
    canManage: boolean;
    onCreate: () => void;
}

const SELECT_CLASS =
    'h-9 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

export default function UsersToolbar({ filters, roles, canManage, onCreate }: UsersToolbarProps) {
    const { search, setSearch, role, status, changeRole, changeStatus, reset, hasActive } = filters;

    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative w-64">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau email..."
                        className="h-9 w-full rounded border border-slate-200 bg-white pr-8 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            aria-label="Hapus pencarian"
                            className="absolute inset-y-0 right-0 flex w-8 cursor-pointer items-center justify-center text-xs text-slate-400 hover:text-slate-700"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <select
                    value={role}
                    onChange={(e) => changeRole(e.target.value)}
                    aria-label="Filter role"
                    className={SELECT_CLASS}
                >
                    <option value="">Semua Role</option>
                    {roles.map((r) => (
                        <option key={r.id} value={r.name}>
                            {r.name}
                        </option>
                    ))}
                </select>

                <select
                    value={status}
                    onChange={(e) => changeStatus(e.target.value)}
                    aria-label="Filter status"
                    className={SELECT_CLASS}
                >
                    <option value="">Semua Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="locked">Locked</option>
                    <option value="must_change_password">Reset PW</option>
                </select>

                {hasActive && (
                    <button
                        type="button"
                        onClick={reset}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                    >
                        Reset
                    </button>
                )}
            </div>

            {canManage && (
                <button
                    type="button"
                    onClick={onCreate}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                >
                    + Tambah User
                </button>
            )}
        </div>
    );
}
