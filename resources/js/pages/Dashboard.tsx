import { Head } from '@inertiajs/react';
import { usePermissions } from '../hooks/usePermissions';
import AppLayout from '../layouts/AppLayout';

interface DashboardProps {
    isManagement: boolean;
    stats: {
        totalUsers: number;
        totalRoles: number;
        activeAPIClients: number;
    };
}

const SELF_SERVICE_CARDS = [
    { label: 'Absensi Hari Ini', note: 'Tersedia pada Fase 3 (Attendance & Shift).' },
    { label: 'Sisa Cuti', note: 'Tersedia pada Fase 3 (Leave Management).' },
    { label: 'Slip Gaji Terakhir', note: 'Tersedia pada Fase 4 (Payroll).' },
];

const CARD_LABEL_CLASS = 'text-xs font-medium uppercase tracking-wider text-slate-500';

export default function Dashboard({ isManagement, stats }: DashboardProps) {
    const { user } = usePermissions();
    const permissions = user?.permissions ?? [];

    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="mb-6">
                <h2 className="text-xl font-semibold text-slate-900">Selamat datang, {user?.name}</h2>
                <p className="mt-1 text-sm text-slate-500">
                    {isManagement
                        ? 'Ringkasan sistem HRMS — Fase 1 (Auth & RBAC aktif).'
                        : 'Portal layanan mandiri karyawan.'}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {isManagement ? (
                    <>
                        <StatCard label="Active Users" value={stats.totalUsers} />
                        <StatCard label="Configured Roles" value={stats.totalRoles} />
                        <StatCard label="Active API Clients" value={stats.activeAPIClients} />
                    </>
                ) : (
                    SELF_SERVICE_CARDS.map((card) => (
                        <div key={card.label} className="rounded-md border border-slate-200 bg-white p-4">
                            <p className={CARD_LABEL_CLASS}>{card.label}</p>
                            <p className="mt-2 text-sm text-slate-600">{card.note}</p>
                        </div>
                    ))
                )}
            </div>

            <div className="mt-6 rounded-md border border-slate-200 bg-white p-4">
                <p className={CARD_LABEL_CLASS}>Permissions Aktif ({permissions.length})</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {permissions.map((perm) => (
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
            <p className={CARD_LABEL_CLASS}>{label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
        </div>
    );
}
