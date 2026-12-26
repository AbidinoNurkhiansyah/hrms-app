import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { RoleCreateModal, RoleDeleteDialog, type Role, RolesTable } from '../../features/roles';
import AppLayout from '../../layouts/AppLayout';

interface RolesIndexProps {
    roles: Role[];
}

export default function RolesIndex({ roles }: RolesIndexProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);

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
                    onClick={() => setCreateOpen(true)}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                >
                    + Tambah Role
                </button>
            </div>

            <RolesTable roles={roles} onDelete={setDeleteTarget} />

            {createOpen && <RoleCreateModal onClose={() => setCreateOpen(false)} />}

            <RoleDeleteDialog role={deleteTarget} onClose={() => setDeleteTarget(null)} />
        </AppLayout>
    );
}
