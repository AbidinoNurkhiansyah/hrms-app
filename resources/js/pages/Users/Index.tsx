import { Head } from '@inertiajs/react';
import { useState } from 'react';
import Pagination, { type Paginated } from '../../components/Pagination';
import {
    type RoleOption,
    type UserConfirmAction,
    UserConfirmDialog,
    type UserFilters,
    UserFormModal,
    type UserRow,
    UsersTable,
    UsersToolbar,
    useUserFilters,
} from '../../features/users';
import { usePermissions } from '../../hooks/usePermissions';
import AppLayout from '../../layouts/AppLayout';

interface UsersIndexProps {
    users: Paginated<UserRow>;
    roles: RoleOption[];
    filters: UserFilters;
}

export default function UsersIndex({ users, roles, filters }: UsersIndexProps) {
    const { user: currentUser, can } = usePermissions();
    const canManage = can('users.manage');

    const userFilters = useUserFilters(filters);
    const [formTarget, setFormTarget] = useState<{ user: UserRow | null } | null>(null);
    const [confirmAction, setConfirmAction] = useState<UserConfirmAction | null>(null);

    return (
        <AppLayout title="Users">
            <Head title="Users" />

            <UsersToolbar
                filters={userFilters}
                roles={roles}
                canManage={canManage}
                onCreate={() => setFormTarget({ user: null })}
            />

            <UsersTable
                users={users}
                canManage={canManage}
                currentUserId={currentUser?.id}
                onEdit={(user) => setFormTarget({ user })}
                onUnlock={(user) => setConfirmAction({ type: 'unlock', user })}
                onDelete={(user) => setConfirmAction({ type: 'delete', user })}
            />

            <Pagination paginator={users} />

            {formTarget && <UserFormModal user={formTarget.user} roles={roles} onClose={() => setFormTarget(null)} />}

            <UserConfirmDialog action={confirmAction} onClose={() => setConfirmAction(null)} />
        </AppLayout>
    );
}
