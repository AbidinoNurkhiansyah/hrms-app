import { Head, usePage } from '@inertiajs/react';
import AppLayout from '../layouts/AppLayout';
import type { SharedProps } from '../types/auth';

interface DashboardProps {
    isManagement: boolean;
    stats: {
        totalUsers: number;
        totalRoles: number;
        activeAPIClients: number;
    };
}

export default function Dashboard({ isManagement, stats }: DashboardProps) {
    const { auth } = usePage<SharedProps>().props;
    const user = auth.user;

    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="mb-6">
                <h2 className="text-xl font-semibold text-slate-900">
                    Selamat datang, {user?.name}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    {isManagement
                        ? 'Ringkasan sistem HRMS — Fase 1 (Auth & RBAC aktif).'
                        : 'Portal layanan mandiri karyawan.'}
                </p>
            </div>

            {isManagement ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard label="Active Users" value={stats.totalUsers} />
                    <StatCard label="Configured Roles" value={stats.totalRoles} />
                    <StatCard
                        label="Active API Clients"
                        value={stats.activeAPIClients}
                    />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Absensi Hari Ini
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                            Tersedia pada Fase 3 (Attendance & Shift).
                        </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Sisa Cuti
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                            Tersedia pada Fase 3 (Leave Management).
                        </p>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                            Slip Gaji Terakhir
                        </p>
                        <p className="mt-2 text-sm text-slate-600">
                            Tersedia pada Fase 4 (Payroll).
                        </p>
                    </div>
                </div>
            )}

            <div className="mt-6 rounded-md border border-slate-200 bg-white p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Permissions Aktif ({user?.permissions?.length ?? 0})
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {(user?.permissions ?? []).map((perm) => (
                        <span
                            key={perm}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700"
                        >
                            {perm}
                        </span>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-md border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {label}
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {value}
            </p>
        </div>
    );
}
