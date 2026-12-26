import { usePage } from '@inertiajs/react';
import type { SharedProps } from '../types/auth';

export function usePermissions() {
    const user = usePage<SharedProps>().props.auth.user;
    const isAdmin = user?.roles?.includes('admin') ?? false;
    const granted = new Set(user?.permissions ?? []);

    return {
        user,
        can: (permission: string) => isAdmin || granted.has(permission),
    };
}
