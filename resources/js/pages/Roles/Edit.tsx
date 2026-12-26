import { Head, Link } from '@inertiajs/react';
import { PermissionMatrix, type Permission, type Role, RoleInfoForm } from '../../features/roles';
import AppLayout from '../../layouts/AppLayout';

interface RolesEditProps {
    role: Role;
    permissions: Permission[];
}

export default function RolesEdit({ role, permissions }: RolesEditProps) {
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
                <RoleInfoForm role={role} />
                <PermissionMatrix role={role} permissions={permissions} />
            </div>
        </AppLayout>
    );
}
