import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { UserFilters } from '../types';

function applyFilters(next: UserFilters) {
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

export function useUserFilters(filters: UserFilters) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [role, setRole] = useState(filters.role ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    useEffect(() => {
        if (search === (filters.search ?? '')) return;

        const timer = setTimeout(() => {
            applyFilters({ search, role, status });
        }, 300);

        return () => clearTimeout(timer);
    }, [search, filters.search, role, status]);

    function changeRole(value: string) {
        setRole(value);
        applyFilters({ search, role: value, status });
    }

    function changeStatus(value: string) {
        setStatus(value);
        applyFilters({ search, role, status: value });
    }

    function reset() {
        setSearch('');
        setRole('');
        setStatus('');
        applyFilters({ search: '', role: '', status: '' });
    }

    return {
        search,
        setSearch,
        role,
        status,
        changeRole,
        changeStatus,
        reset,
        hasActive: Boolean(search || role || status),
    };
}
