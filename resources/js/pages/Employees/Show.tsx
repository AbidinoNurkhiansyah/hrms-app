import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import {
    type EmployeeDetail,
    EmployeeDocumentsTable,
    EmployeeFamiliesTable,
    EmployeeMainInfo,
} from '../../features/employees';
import { usePermissions } from '../../hooks/usePermissions';
import AppLayout from '../../layouts/AppLayout';

export default function EmployeeShow({ employee }: { employee: EmployeeDetail }) {
    const { can } = usePermissions();
    const canManage = can('employees.manage');
    const [tab, setTab] = useState<'main' | 'families' | 'documents'>('main');
    const [action, setAction] = useState<'promote' | 'resign' | 'terminate' | null>(null);
    const [loading, setLoading] = useState(false);

    function runLifecycle() {
        if (!action) return;
        setLoading(true);
        router.post(
            `/employees/${employee.id}/${action}`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setLoading(false);
                    setAction(null);
                },
            },
        );
    }

    const fullName = `${employee.first_name} ${employee.last_name ?? ''}`.trim();

    return (
        <AppLayout title={`Pegawai — ${fullName}`}>
            <Head title={fullName} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <Link href="/employees" className="text-xs font-medium text-slate-600 hover:text-slate-900">
                    ← Kembali ke Daftar Pegawai
                </Link>
                <div className="flex flex-wrap gap-2">
                    {can('employees.edit') && (
                        <Link
                            href={`/employees/${employee.id}/edit`}
                            className="inline-flex h-8 items-center rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Edit
                        </Link>
                    )}
                    {canManage && employee.employment_status !== 'active' && employee.is_active && (
                        <button
                            type="button"
                            onClick={() => setAction('promote')}
                            className="h-8 cursor-pointer rounded bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700"
                        >
                            Promote Tetap
                        </button>
                    )}
                    {canManage && employee.is_active && (
                        <>
                            <button
                                type="button"
                                onClick={() => setAction('resign')}
                                className="h-8 cursor-pointer rounded border border-amber-200 bg-amber-50 px-3 text-xs font-medium text-amber-700 hover:bg-amber-100"
                            >
                                Resign
                            </button>
                            <button
                                type="button"
                                onClick={() => setAction('terminate')}
                                className="h-8 cursor-pointer rounded border border-rose-200 bg-white px-3 text-xs font-medium text-rose-600 hover:bg-rose-50"
                            >
                                Terminate
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-5">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">{fullName}</h2>
                    <p className="font-mono text-xs text-slate-500">
                        {employee.employee_number} · {employee.email}
                    </p>
                </div>
                <StatusBadge tone={employee.is_active ? 'success' : 'danger'}>{employee.employment_status}</StatusBadge>
            </div>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-1 border-b border-slate-200">
                {(
                    [
                        { id: 'main', label: 'Utama' },
                        { id: 'families', label: 'Keluarga', count: employee.families?.length ?? 0 },
                        { id: 'documents', label: 'Dokumen', count: employee.documents?.length ?? 0 },
                    ] as const
                ).map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-b-2 px-4 py-2 text-center text-xs font-medium transition-colors ${
                            tab === item.id
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        <span>{item.label}</span>
                        {'count' in item && item.count > 0 && (
                            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                                {item.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {tab === 'main' && <EmployeeMainInfo employee={employee} />}
            {tab === 'families' && (
                <EmployeeFamiliesTable
                    employeeId={employee.id}
                    families={employee.families ?? []}
                    canEdit={can('employees.edit')}
                />
            )}
            {tab === 'documents' && (
                <EmployeeDocumentsTable
                    employeeId={employee.id}
                    documents={employee.documents ?? []}
                    canEdit={can('employees.edit')}
                />
            )}

            <ConfirmDialog
                open={action !== null}
                title={
                    action === 'promote'
                        ? 'Promosi Pegawai Tetap'
                        : action === 'resign'
                          ? 'Proses Resign'
                          : 'Proses Terminasi'
                }
                description={
                    <>
                        Konfirmasi aksi <strong>{action}</strong> untuk <strong>{fullName}</strong>?
                    </>
                }
                confirmLabel="Ya, Lanjutkan"
                variant={action === 'promote' ? 'primary' : 'danger'}
                loading={loading}
                onConfirm={runLifecycle}
                onCancel={() => setAction(null)}
            />
        </AppLayout>
    );
}
