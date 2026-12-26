import { router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import ConfirmDialog from '../../../components/ConfirmDialog';
import type { Permission, Role } from '../types';

interface PermissionMatrixProps {
    role: Role;
    permissions: Permission[];
}

export default function PermissionMatrix({ role, permissions }: PermissionMatrixProps) {
    const [checkedIds, setCheckedIds] = useState<number[]>(() => role.permissions?.map((p) => p.id) ?? []);
    const [saving, setSaving] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const groups = useMemo(() => {
        const byGroup = new Map<string, Permission[]>();
        for (const p of permissions) {
            const list = byGroup.get(p.group) ?? [];
            list.push(p);
            byGroup.set(p.group, list);
        }
        return Array.from(byGroup.entries());
    }, [permissions]);

    const allChecked = permissions.length > 0 && checkedIds.length === permissions.length;

    function togglePermission(id: number) {
        setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    }

    function toggleGroup(groupPerms: Permission[]) {
        const ids = groupPerms.map((p) => p.id);
        const groupChecked = ids.every((id) => checkedIds.includes(id));
        if (groupChecked) {
            setCheckedIds((prev) => prev.filter((id) => !ids.includes(id)));
        } else {
            setCheckedIds((prev) => Array.from(new Set([...prev, ...ids])));
        }
    }

    function toggleAll() {
        setCheckedIds(allChecked ? [] : permissions.map((p) => p.id));
    }

    function save() {
        setSaving(true);
        router.put(
            `/roles/${role.id}/permissions`,
            { permission_ids: checkedIds },
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => {
                    setSaving(false);
                    setConfirmOpen(false);
                },
            },
        );
    }

    return (
        <>
            <section className="rounded-md border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                            Permission Matrix — <span className="text-blue-700">{role.name}</span>
                        </h2>
                        <p className="font-mono text-xs tabular-nums text-slate-500">
                            {checkedIds.length} / {permissions.length} permission aktif
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={toggleAll}
                            className="h-8 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                        >
                            {allChecked ? 'Lepas Semua' : 'Pilih Semua'}
                        </button>
                        <button
                            type="button"
                            disabled={saving}
                            onClick={() => setConfirmOpen(true)}
                            className="h-8 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:opacity-60"
                        >
                            {saving ? 'Menyimpan...' : 'Simpan Permissions'}
                        </button>
                    </div>
                </div>

                <div className="divide-y divide-slate-100 p-5">
                    {groups.map(([group, perms]) => {
                        const groupChecked = perms.every((p) => checkedIds.includes(p.id));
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
                                        {groupChecked ? 'Lepas Grup' : 'Pilih Grup'}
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
                                                checked={checkedIds.includes(perm.id)}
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

            <ConfirmDialog
                open={confirmOpen}
                title="Simpan Permissions"
                description={
                    <>
                        Simpan perubahan <strong>{checkedIds.length}</strong> permission untuk role{' '}
                        <strong>{role.name}</strong>?
                    </>
                }
                confirmLabel="Ya, Simpan"
                variant="primary"
                loading={saving}
                onConfirm={save}
                onCancel={() => setConfirmOpen(false)}
            />
        </>
    );
}
