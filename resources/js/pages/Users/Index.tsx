import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import Pagination, { type Paginated } from '../../components/Pagination';
import PasswordInput from '../../components/PasswordInput';
import AppLayout from '../../layouts/AppLayout';
import type { SharedProps } from '../../types/auth';

interface RoleOption {
    id: number;
    name: string;
    description?: string | null;
}

interface UserRow {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    must_change_password: boolean;
    is_locked: boolean;
    failed_login_attempts: number;
    locked_until: string | null;
    last_login_at: string | null;
    roles: { id: number; name: string }[];
}

interface UsersIndexProps {
    users: Paginated<UserRow>;
    roles: RoleOption[];
    filters: { search: string; role: string; status: string };
}

export default function UsersIndex({ users, roles, filters }: UsersIndexProps) {
    const { auth } = usePage<SharedProps>().props;
    const currentUser = auth.user;
    const canManage =
        (currentUser?.roles?.includes('admin') ?? false) ||
        (currentUser?.permissions?.includes('users.manage') ?? false);

    const [search, setSearch] = useState(filters.search ?? '');
    const [roleFilter, setRoleFilter] = useState(filters.role ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<UserRow | null>(null);
    const [confirmAction, setConfirmAction] = useState<{
        type: 'delete' | 'unlock';
        user: UserRow;
    } | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const form = useForm<{
        name: string;
        email: string;
        password: string;
        role_ids: number[];
        is_active: boolean;
        must_change_password: boolean;
    }>({
        name: '',
        email: '',
        password: '',
        role_ids: [],
        is_active: true,
        must_change_password: false,
    });

    function openCreate() {
        setEditing(null);
        form.clearErrors();
        form.setData({
            name: '',
            email: '',
            password: '',
            role_ids: roles[0] ? [roles[0].id] : [],
            is_active: true,
            must_change_password: true,
        });
        setModalOpen(true);
    }

    function openEdit(u: UserRow) {
        setEditing(u);
        form.clearErrors();
        form.setData({
            name: u.name,
            email: u.email,
            password: '',
            role_ids: u.roles.map((r) => r.id),
            is_active: u.is_active,
            must_change_password: u.must_change_password,
        });
        setModalOpen(true);
    }

    function toggleRole(id: number) {
        const exists = form.data.role_ids.includes(id);
        form.setData('role_ids', exists ? form.data.role_ids.filter((r) => r !== id) : [...form.data.role_ids, id]);
    }

    function submitForm(e: React.FormEvent) {
        e.preventDefault();
        if (editing) {
            form.put(`/users/${editing.id}`, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/users', {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    }

    function applyFilters(next: { search: string; role: string; status: string }) {
        const params: Record<string, string> = {};
        if (next.search) params.search = next.search;
        if (next.role) params.role = next.role;
        if (next.status) params.status = next.status;

        router.get('/users', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    useEffect(() => {
        const currentFilter = filters.search ?? '';
        if (search === currentFilter) return;

        const timer = setTimeout(() => {
            applyFilters({ search, role: roleFilter, status: statusFilter });
        }, 300);

        return () => clearTimeout(timer);
    }, [search, filters.search, roleFilter, statusFilter]);

    function handleRoleChange(value: string) {
        setRoleFilter(value);
        applyFilters({ search, role: value, status: statusFilter });
    }

    function handleStatusChange(value: string) {
        setStatusFilter(value);
        applyFilters({ search, role: roleFilter, status: value });
    }

    function resetFilters() {
        setSearch('');
        setRoleFilter('');
        setStatusFilter('');
        applyFilters({ search: '', role: '', status: '' });
    }

    const hasActiveFilters = Boolean(search || roleFilter || statusFilter);

    function handleUnlock(u: UserRow) {
        setConfirmAction({ type: 'unlock', user: u });
    }

    function handleDelete(u: UserRow) {
        setConfirmAction({ type: 'delete', user: u });
    }

    function executeConfirmAction() {
        if (!confirmAction) return;
        setActionLoading(true);
        const onFinish = () => {
            setActionLoading(false);
            setConfirmAction(null);
        };
        if (confirmAction.type === 'unlock') {
            router.post(
                `/users/${confirmAction.user.id}/unlock`,
                {},
                { preserveState: true, preserveScroll: true, onFinish },
            );
        } else {
            router.delete(`/users/${confirmAction.user.id}`, { preserveState: true, preserveScroll: true, onFinish });
        }
    }

    return (
        <AppLayout title="Users">
            <Head title="Users" />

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
                        value={roleFilter}
                        onChange={(e) => handleRoleChange(e.target.value)}
                        aria-label="Filter role"
                        className="h-9 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    >
                        <option value="">Semua Role</option>
                        {roles.map((r) => (
                            <option key={r.id} value={r.name}>
                                {r.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        aria-label="Filter status"
                        className="h-9 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    >
                        <option value="">Semua Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="locked">Locked</option>
                        <option value="must_change_password">Reset PW</option>
                    </select>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                        >
                            Reset
                        </button>
                    )}
                </div>

                {canManage && (
                    <button
                        type="button"
                        onClick={openCreate}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                    >
                        + Tambah User
                    </button>
                )}
            </div>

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
                                <td
                                    colSpan={canManage ? 6 : 5}
                                    className="px-4 py-8 text-center text-sm text-slate-400"
                                >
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
                                            <span
                                                className={`rounded border px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${
                                                    u.is_active
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                        : 'border-slate-200 bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {u.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                            {u.is_locked && (
                                                <span className="rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-rose-700">
                                                    Locked ({u.failed_login_attempts})
                                                </span>
                                            )}
                                            {u.must_change_password && (
                                                <span className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-amber-700">
                                                    Reset PW
                                                </span>
                                            )}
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
                                                        onClick={() => handleUnlock(u)}
                                                        className="cursor-pointer rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 transition-colors duration-100 hover:bg-amber-100"
                                                    >
                                                        Unlock
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(u)}
                                                    className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                                                >
                                                    Edit
                                                </button>
                                                {currentUser?.id !== u.id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(u)}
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

            <Pagination paginator={users} />

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-md rounded-md border border-slate-200 bg-white p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-slate-900">
                                {editing ? 'Edit User' : 'Tambah User'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="cursor-pointer text-xs text-slate-500 hover:text-slate-900"
                            >
                                Tutup
                            </button>
                        </div>

                        <form onSubmit={submitForm} className="space-y-3.5">
                            {(form.errors.role_ids ?? form.errors.is_active) && (
                                <div
                                    role="alert"
                                    className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                                >
                                    {form.errors.role_ids ?? form.errors.is_active}
                                </div>
                            )}

                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">Nama</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                />
                                {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                />
                                {form.errors.email && <p className="mt-1 text-xs text-rose-600">{form.errors.email}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">
                                    Password{' '}
                                    {editing && (
                                        <span className="font-normal text-slate-400">
                                            (kosongkan jika tidak diubah)
                                        </span>
                                    )}
                                </label>
                                <PasswordInput
                                    required={!editing}
                                    minLength={8}
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                />
                                {form.errors.password && (
                                    <p className="mt-1 text-xs text-rose-600">{form.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-slate-700">Roles</label>
                                <div className="grid grid-cols-2 gap-1.5 rounded border border-slate-200 bg-slate-50 p-2.5">
                                    {roles.map((r) => (
                                        <label
                                            key={r.id}
                                            className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={form.data.role_ids.includes(r.id)}
                                                onChange={() => toggleRole(r.id)}
                                                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                            />
                                            <span>{r.name}</span>
                                        </label>
                                    ))}
                                </div>
                                {form.errors.role_ids && (
                                    <p className="mt-1 text-xs text-rose-600">{form.errors.role_ids}</p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2 pt-1">
                                <div>
                                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                                        <input
                                            type="checkbox"
                                            checked={form.data.is_active}
                                            onChange={(e) => form.setData('is_active', e.target.checked)}
                                            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                        />
                                        Akun aktif
                                    </label>
                                    {form.errors.is_active && (
                                        <p className="mt-1 text-xs text-rose-600">{form.errors.is_active}</p>
                                    )}
                                </div>
                                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.data.must_change_password}
                                        onChange={(e) => form.setData('must_change_password', e.target.checked)}
                                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                    />
                                    Wajib ganti password saat login berikutnya
                                </label>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {form.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmDialog
                open={confirmAction !== null}
                title={confirmAction?.type === 'unlock' ? 'Buka Kunci Akun' : 'Hapus User'}
                description={
                    confirmAction?.type === 'unlock' ? (
                        <>
                            Buka kunci akun <strong>{confirmAction.user.name}</strong> ({confirmAction.user.email}) dan
                            reset percobaan login gagal?
                        </>
                    ) : (
                        <>
                            Hapus user <strong>{confirmAction?.user.name}</strong> ({confirmAction?.user.email})?
                        </>
                    )
                }
                confirmLabel={confirmAction?.type === 'unlock' ? 'Ya, Unlock' : 'Hapus'}
                variant={confirmAction?.type === 'unlock' ? 'warning' : 'danger'}
                loading={actionLoading}
                onConfirm={executeConfirmAction}
                onCancel={() => setConfirmAction(null)}
            />
        </AppLayout>
    );
}
