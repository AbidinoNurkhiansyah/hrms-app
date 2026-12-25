import { Head, Link, router, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import AppLayout from '../../layouts/AppLayout';

interface Permission {
    id: number;
    name: string;
    group: string;
    description?: string | null;
}

interface Role {
    id: number;
    name: string;
    description?: string | null;
    permissions?: Permission[];
}

interface RolesEditProps {
    role: Role;
    permissions: Permission[];
}

export default function RolesEdit({ role, permissions }: RolesEditProps) {
    const isAdminRole = role.name === 'admin';

    const roleForm = useForm<{ name: string; description: string }>({
        name: role.name,
        description: role.description ?? '',
    });

    const [checkedPermIds, setCheckedPermIds] = useState<number[]>(() => role.permissions?.map((p) => p.id) ?? []);
    const [savingPerms, setSavingPerms] = useState(false);
    const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

    const groupedPermissions = useMemo(() => {
        const groups = new Map<string, Permission[]>();
        for (const p of permissions) {
            const list = groups.get(p.group) ?? [];
            list.push(p);
            groups.set(p.group, list);
        }
        return Array.from(groups.entries());
    }, [permissions]);

    const allCheckedGlobal = permissions.length > 0 && checkedPermIds.length === permissions.length;

    function submitRole(e: React.FormEvent) {
        e.preventDefault();
        roleForm.put(`/roles/${role.id}`, {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function togglePermission(id: number) {
        setCheckedPermIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }

    function toggleGroup(groupPerms: Permission[]) {
        const ids = groupPerms.map((p) => p.id);
        const allChecked = ids.every((id) => checkedPermIds.includes(id));
        if (allChecked) {
            setCheckedPermIds((prev) => prev.filter((id) => !ids.includes(id)));
        } else {
            setCheckedPermIds((prev) => Array.from(new Set([...prev, ...ids])));
        }
    }

    function toggleAllGlobal() {
        if (allCheckedGlobal) {
            setCheckedPermIds([]);
        } else {
            setCheckedPermIds(permissions.map((p) => p.id));
        }
    }

    function confirmSavePermissions() {
        setSavingPerms(true);
        router.put(
            `/roles/${role.id}/permissions`,
            { permission_ids: checkedPermIds },
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => {
                    setSavingPerms(false);
                    setConfirmSaveOpen(false);
                },
            },
        );
    }

    return (
        <AppLayout title={`Edit Role — ${role.name}`}>
            <Head title={`Edit Role — ${role.name}`} />

            <div className="mb-4 flex items-center justify-between gap-2">
                <Link
                    href="/roles"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors duration-100 hover:text-slate-900"
                >
                    ← Kembali ke Daftar Role
                </Link>
            </div>

            <div className="space-y-5">
                <section className="rounded-md border border-slate-200 bg-white p-5">
                    <div className="mb-4">
                        <h2 className="text-sm font-semibold text-slate-900">Informasi Role</h2>
                        <p className="mt-0.5 text-xs text-slate-500">Ubah nama dan deskripsi role.</p>
                    </div>

                    <form onSubmit={submitRole} className="grid grid-cols-1 gap-4 md:grid-cols-12">
                        <div className="md:col-span-4">
                            <label htmlFor="role_name" className="mb-1 block text-xs font-medium text-slate-700">
                                Nama Role
                            </label>
                            <input
                                id="role_name"
                                type="text"
                                required
                                disabled={isAdminRole}
                                value={roleForm.data.name}
                                onChange={(e) => roleForm.setData('name', e.target.value)}
                                className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 disabled:bg-slate-50 disabled:text-slate-500"
                            />
                            {roleForm.errors.name && (
                                <p className="mt-1 text-xs text-rose-600">{roleForm.errors.name}</p>
                            )}
                        </div>

                        <div className="md:col-span-6">
                            <label htmlFor="role_description" className="mb-1 block text-xs font-medium text-slate-700">
                                Deskripsi
                            </label>
                            <input
                                id="role_description"
                                type="text"
                                value={roleForm.data.description}
                                onChange={(e) => roleForm.setData('description', e.target.value)}
                                className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                            />
                            {roleForm.errors.description && (
                                <p className="mt-1 text-xs text-rose-600">{roleForm.errors.description}</p>
                            )}
                        </div>

                        <div className="flex items-end md:col-span-2">
                            <button
                                type="submit"
                                disabled={roleForm.processing}
                                className="h-9 w-full cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:opacity-60"
                            >
                                {roleForm.processing ? 'Menyimpan...' : 'Simpan Info'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="rounded-md border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900">
                                Permission Matrix — <span className="text-blue-700">{role.name}</span>
                            </h2>
                            <p className="font-mono text-xs tabular-nums text-slate-500">
                                {checkedPermIds.length} / {permissions.length} permission aktif
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={toggleAllGlobal}
                                className="h-8 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                            >
                                {allCheckedGlobal ? 'Lepas Semua' : 'Pilih Semua'}
                            </button>
                            <button
                                type="button"
                                disabled={savingPerms}
                                onClick={() => setConfirmSaveOpen(true)}
                                className="h-8 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:opacity-60"
                            >
                                {savingPerms ? 'Menyimpan...' : 'Simpan Permissions'}
                            </button>
                        </div>
                    </div>

                    <div className="divide-y divide-slate-100 p-5">
                        {groupedPermissions.map(([group, perms]) => {
                            const allChecked = perms.every((p) => checkedPermIds.includes(p.id));
                            return (
                                <div key={group} className="py-3.5 first:pt-0 last:pb-0">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                                            {group}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => toggleGroup(perms)}
                                            className="cursor-pointer text-[11px] font-medium text-blue-600 hover:text-blue-700"
                                        >
                                            {allChecked ? 'Lepas Grup' : 'Pilih Grup'}
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
                                        {perms.map((perm) => (
                                            <label
                                                key={perm.id}
                                                className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checkedPermIds.includes(perm.id)}
                                                    onChange={() => togglePermission(perm.id)}
                                                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                                />
                                                <span className="truncate font-mono text-[11px]">{perm.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <ConfirmDialog
                open={confirmSaveOpen}
                title="Simpan Permissions"
                description={
                    <>
                        Simpan perubahan <strong>{checkedPermIds.length}</strong> permission untuk role{' '}
                        <strong>{role.name}</strong>?
                    </>
                }
                confirmLabel="Ya, Simpan"
                variant="primary"
                loading={savingPerms}
                onConfirm={confirmSavePermissions}
                onCancel={() => setConfirmSaveOpen(false)}
            />
        </AppLayout>
    );
}
