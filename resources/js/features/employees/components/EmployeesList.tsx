import { Link, router } from '@inertiajs/react';
import { Plus, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import StatusBadge from '../../../components/StatusBadge';
import type { EmployeeFilters, EmployeeRef, EmployeeRow } from '../types';

const STATUS_TONE: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
    active: 'success',
    probation: 'warning',
    contract: 'warning',
    resigned: 'neutral',
    terminated: 'danger',
    retired: 'neutral',
};

const TABS = [
    { id: '', label: 'Semua Pegawai' },
    { id: 'expiring', label: 'Kontrak Hampir Habis' },
    { id: 'probation', label: 'Masa Percobaan' },
] as const;

const SELECT_CLASS =
    'h-9 rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

function visitEmployees(next: EmployeeFilters) {
    const params: Record<string, string> = {};
    if (next.search) params.search = next.search;
    if (next.department_id) params.department_id = next.department_id;
    if (next.position_id) params.position_id = next.position_id;
    if (next.status) params.status = next.status;
    if (next.tab) params.tab = next.tab;
    router.get('/employees', params, { preserveState: true, preserveScroll: true, replace: true });
}

export function EmployeesToolbar({
    filters,
    departments,
    positions,
    canCreate,
}: {
    filters: EmployeeFilters;
    departments: EmployeeRef[];
    positions: EmployeeRef[];
    canCreate: boolean;
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [departmentId, setDepartmentId] = useState(filters.department_id ?? '');
    const [positionId, setPositionId] = useState(filters.position_id ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [tab, setTab] = useState(filters.tab ?? '');

    useEffect(() => {
        if (search === (filters.search ?? '')) return;

        const timer = setTimeout(() => {
            visitEmployees({ search, department_id: departmentId, position_id: positionId, status, tab });
        }, 300);

        return () => clearTimeout(timer);
    }, [search, filters.search, departmentId, positionId, status, tab]);

    const hasActive = Boolean(search || departmentId || positionId || status);

    function changeTab(nextTab: string) {
        setTab(nextTab);
        visitEmployees({ search, department_id: departmentId, position_id: positionId, status, tab: nextTab });
    }

    function changeDepartment(nextDept: string) {
        setDepartmentId(nextDept);
        visitEmployees({ search, department_id: nextDept, position_id: positionId, status, tab });
    }

    function changePosition(nextPos: string) {
        setPositionId(nextPos);
        visitEmployees({ search, department_id: departmentId, position_id: nextPos, status, tab });
    }

    function changeStatus(nextStatus: string) {
        setStatus(nextStatus);
        visitEmployees({ search, department_id: departmentId, position_id: positionId, status: nextStatus, tab });
    }

    function resetFilters() {
        setSearch('');
        setDepartmentId('');
        setPositionId('');
        setStatus('');
        visitEmployees({ search: '', department_id: '', position_id: '', status: '', tab });
    }

    return (
        <div className="mb-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200">
                {TABS.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => changeTab(item.id)}
                        className={`inline-flex flex-1 cursor-pointer items-center justify-center border-b-2 px-4 py-2 text-center text-xs font-medium transition-colors ${
                            tab === item.id
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <div className="relative min-w-48 flex-1 sm:max-w-64">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari NIK, nama, atau email..."
                            aria-label="Cari pegawai"
                            className="h-9 w-full rounded border border-slate-200 bg-white pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                aria-label="Hapus pencarian"
                                className="absolute inset-y-0 right-0 flex w-8 cursor-pointer items-center justify-center text-slate-400 hover:text-slate-700"
                            >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <select
                        value={departmentId}
                        onChange={(e) => changeDepartment(e.target.value)}
                        aria-label="Filter departemen"
                        className={`${SELECT_CLASS} max-w-44`}
                    >
                        <option value="">Semua Departemen</option>
                        {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={positionId}
                        onChange={(e) => changePosition(e.target.value)}
                        aria-label="Filter jabatan"
                        className={`${SELECT_CLASS} max-w-44`}
                    >
                        <option value="">Semua Jabatan</option>
                        {positions.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => changeStatus(e.target.value)}
                        aria-label="Filter status"
                        className={`${SELECT_CLASS} max-w-36`}
                    >
                        <option value="">Semua Status</option>
                        <option value="active">Active</option>
                        <option value="probation">Probation</option>
                        <option value="contract">Contract</option>
                        <option value="resigned">Resigned</option>
                        <option value="terminated">Terminated</option>
                        <option value="retired">Retired</option>
                    </select>

                    {hasActive && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="h-9 shrink-0 cursor-pointer rounded border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                            Reset
                        </button>
                    )}
                </div>

                {canCreate && (
                    <Link
                        href="/employees/create"
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                    >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah Pegawai</span>
                    </Link>
                )}
            </div>
        </div>
    );
}

export function EmployeesTable({ employees }: { employees: EmployeeRow[] }) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">NIK</th>
                        <th className="px-4 py-2.5">Pegawai</th>
                        <th className="px-4 py-2.5">Departemen</th>
                        <th className="px-4 py-2.5">Jabatan</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5">Akhir Kontrak</th>
                        <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {employees.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                Tidak ada data pegawai ditemukan.
                            </td>
                        </tr>
                    ) : (
                        employees.map((emp) => (
                            <tr key={emp.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-mono text-xs text-slate-700">{emp.employee_number}</td>
                                <td className="px-4 py-2.5">
                                    <div className="font-medium text-slate-900">
                                        {emp.first_name} {emp.last_name ?? ''}
                                    </div>
                                    <div className="font-mono text-xs text-slate-500">{emp.email}</div>
                                </td>
                                <td className="px-4 py-2.5 text-xs text-slate-700">{emp.department?.name ?? '—'}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-700">{emp.position?.name ?? '—'}</td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge tone={STATUS_TONE[emp.employment_status] ?? 'neutral'}>
                                        {emp.employment_status}
                                    </StatusBadge>
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                                    {emp.contract_end_date ?? '—'}
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                    <Link
                                        href={`/employees/${emp.id}`}
                                        className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                    >
                                        Detail
                                    </Link>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
