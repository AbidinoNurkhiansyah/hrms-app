import { useMemo, useState } from 'react';
import type { PositionFilters, PositionRow } from '../types';

const INITIAL_FILTERS: PositionFilters = {
    search: '',
    department_id: '',
    level: '',
    status: '',
};

export function usePositionFilters(positions: PositionRow[]) {
    const [filters, setFilters] = useState<PositionFilters>(INITIAL_FILTERS);

    const levels = useMemo(() => Array.from(new Set(positions.map((p) => p.level))).sort((a, b) => a - b), [positions]);

    const filteredPositions = useMemo(() => {
        const q = filters.search.trim().toLowerCase();
        return positions.filter((p) => {
            if (q && !p.code.toLowerCase().includes(q) && !p.name.toLowerCase().includes(q)) {
                return false;
            }
            if (filters.department_id === 'none') {
                if (p.department_id !== null) return false;
            } else if (filters.department_id && String(p.department_id) !== filters.department_id) {
                return false;
            }
            if (filters.level && String(p.level) !== filters.level) {
                return false;
            }
            if (filters.status === 'active' && !p.is_active) return false;
            if (filters.status === 'inactive' && p.is_active) return false;
            return true;
        });
    }, [positions, filters]);

    const hasFilter = Boolean(filters.search || filters.department_id || filters.level || filters.status);

    function updateFilter(next: Partial<PositionFilters>) {
        setFilters((prev) => ({ ...prev, ...next }));
    }

    function resetFilters() {
        setFilters(INITIAL_FILTERS);
    }

    return {
        filters,
        levels,
        filteredPositions,
        hasFilter,
        updateFilter,
        resetFilters,
    };
}
