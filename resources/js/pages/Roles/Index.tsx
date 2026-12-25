import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import AppLayout from '../../layouts/AppLayout';

interface PermissionRef {
    id: number;
    name: string;
}

interface RoleRow {
    id: number;
    name: string;
    description?: string | null;
    permissions?: PermissionRef[];
}

interface RolesIndexProps {
    roles: RoleRow[];
}

export default function RolesIndex({ roles }: RolesIndexProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<RoleRow | null>(null);
    const [deleting, setDeleting] = useState(false);

    const roleForm = useForm<{ name: string; description: string }>({
        name: '',
        description: '',
    });

    function openCreate() {
        roleForm.clearErrors();
        roleForm.setData({ name: '', description: '' });
        setCreateOpen(true);
    }

    function submitCreate(e: React.FormEvent) {
        e.preventDefault();
        roleForm.post('/roles', {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => setCreateOpen(false),
        });
    }

    function confirmDeleteRole() {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/roles/${deleteTarget.id}`, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    }

    return (
        <AppLayout title="Roles & Permissions">
            <Head title="Roles & Permissions" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                    Kelola daftar role sistem. Klik <strong>Edit</strong> pada role untuk mengatur detail & permission
                    matrix.
                </p>
                <button
                    type="button"
                    onClick={openCreate}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                >
                    + Tambah Role
                </button>
            </div>

            <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            <th className="w-12 px-4 py-2.5 text-center">No</th>
                            <th className="px-4 py-2.5">Nama Role</th>
                            <th className="px-4 py-2.5">Deskripsi</th>
                            <th className="px-4 py-2.5">Permissions</th>
                            <th className="px-4 py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[13px]">
                        {roles.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                                    Belum ada role terdaftar.
                                </td>
                            </tr>
                        ) : (
                            roles.map((role, idx) => {
                                const isAdminRole = role.name === 'admin';
                                return (
                                    <tr key={role.id} className="transition-colors duration-100 hover:bg-slate-50">
                                        <td className="px-4 py-2.5 text-center font-mono text-xs tabular-nums text-slate-400">
                                            {idx + 1}
                                        </td>
                                        <td className="px-4 py-2.5 font-semibold text-slate-900">{role.name}</td>
                                        <td className="px-4 py-2.5 text-xs text-slate-600">
                                            {role.description || '—'}
                                        </td>
                                        <td className="px-4 py-2.5">
                                            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-700">
                                                {role.permissions?.length ?? 0} perms
                                            </span>
                                        </td>
                                        <td className="px-4 py-2.5 text-right">
                                            <div className="inline-flex items-center gap-1.5">
                                                <Link
                                                    href={`/roles/${role.id}/edit`}
                                                    className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                                                >
                                                    Edit & Permissions
                                                </Link>
                                                {!isAdminRole && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(role)}
                                                        className="cursor-pointer rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors duration-100 hover:bg-rose-50"
                                                    >
                                                        Hapus
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {createOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-slate-900">Tambah Role</h2>
                            <button
                                type="button"
                                onClick={() => setCreateOpen(false)}
                                className="cursor-pointer text-xs text-slate-500 hover:text-slate-900"
                            >
                                Tutup
                            </button>
                        </div>

                        <form onSubmit={submitCreate} className="space-y-3.5">
                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">Nama Role</label>
                                <input
                                    type="text"
                                    required
                                    value={roleForm.data.name}
                                    onChange={(e) => roleForm.setData('name', e.target.value)}
                                    className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                />
                                {roleForm.errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">{roleForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-medium text-slate-700">Deskripsi</label>
                                <textarea
                                    rows={3}
                                    value={roleForm.data.description}
                                    onChange={(e) => roleForm.setData('description', e.target.value)}
                                    className="w-full rounded border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                />
                                {roleForm.errors.description && (
                                    <p className="mt-1 text-xs text-rose-600">{roleForm.errors.description}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setCreateOpen(false)}
                                    className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={roleForm.processing}
                                    className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {roleForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={deleteTarget !== null}
                title="Hapus Role"
                description={
                    <>
                        Hapus role <strong>{deleteTarget?.name}</strong>?
                    </>
                }
                confirmLabel="Hapus"
                variant="danger"
                loading={deleting}
                onConfirm={confirmDeleteRole}
                onCancel={() => setDeleteTarget(null)}
            />
        </AppLayout>
    );
}
