import type { PositionDepartmentRef, PositionFilters } from '../types';

const SELECT_CLASS =
    'h-9 rounded border border-slate-200 bg-white px-2.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

interface PositionsToolbarProps {
    filters: PositionFilters;
    departments: PositionDepartmentRef[];
    levels: number[];
    totalCount: number;
    filteredCount: number;
    hasFilter: boolean;
    onChange: (next: Partial<PositionFilters>) => void;
    onReset: () => void;
}

export function PositionsToolbar({
    filters,
    departments,
    levels,
    totalCount,
    filteredCount,
    hasFilter,
    onChange,
    onReset,
}: PositionsToolbarProps) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => onChange({ search: e.target.value })}
                    placeholder="Cari kode atau nama jabatan..."
                    className="h-9 w-56 rounded border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
                <select
                    value={filters.department_id}
                    onChange={(e) => onChange({ department_id: e.target.value })}
                    className={SELECT_CLASS}
                >
                    <option value="">Semua Departemen</option>
                    <option value="none">Tanpa Departemen</option>
                    {departments.map((d) => (
                        <option key={d.id} value={String(d.id)}>
                            {d.name}
                        </option>
                    ))}
                </select>
                <select
                    value={filters.level}
                    onChange={(e) => onChange({ level: e.target.value })}
                    className={SELECT_CLASS}
                >
                    <option value="">Semua Level</option>
                    {levels.map((lvl) => (
                        <option key={lvl} value={String(lvl)}>
                            Level {lvl}
                        </option>
                    ))}
                </select>
                <select
                    value={filters.status}
                    onChange={(e) => onChange({ status: e.target.value })}
                    className={SELECT_CLASS}
                >
                    <option value="">Semua Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>
                {hasFilter && (
                    <button
                        type="button"
                        onClick={onReset}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                        Reset
                    </button>
                )}
            </div>
            <p className="text-xs text-slate-500">
                Menampilkan <span className="font-medium text-slate-700">{filteredCount}</span> dari{' '}
                <span className="font-medium text-slate-700">{totalCount}</span> jabatan
            </p>
        </div>
    );
}
