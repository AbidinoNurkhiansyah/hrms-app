import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';
import ChangePasswordModal from '../components/ChangePasswordModal';
import ConfirmDialog from '../components/ConfirmDialog';
import type { SharedProps } from '../types/auth';

interface NavItem {
    label: string;
    href: string;
    permission?: string;
    badge?: string;
}

const NAV_ITEMS: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Users', href: '/users', permission: 'users.view' },
    { label: 'Roles & Permissions', href: '/roles', permission: 'roles.manage' },
    { label: 'API Clients', href: '/api-clients', permission: 'api_clients.manage' },
    { label: 'Employees', href: '#', permission: 'employees.view', badge: 'F2' },
    { label: 'Organization', href: '#', permission: 'departments.view', badge: 'F2' },
    { label: 'Attendance', href: '#', badge: 'F3' },
    { label: 'Approvals', href: '#', permission: 'approvals.view', badge: 'F3' },
    { label: 'Leave', href: '#', badge: 'F3' },
    { label: 'Overtime', href: '#', badge: 'F3' },
    { label: 'Payroll', href: '#', permission: 'payroll.view', badge: 'F4' },
    { label: 'Reports', href: '#', permission: 'reports.export', badge: 'F4' },
    { label: 'Settings', href: '#', permission: 'settings.manage', badge: 'F2' },
];

export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const page = usePage<SharedProps & Record<string, unknown>>();
    const user = page.props.auth.user;
    const appName = page.props.name || 'HRMS';
    const unreadCount = page.props.unread_notifications_count ?? 0;
    const url = page.url;

    const perms = new Set(user?.permissions ?? []);
    const isAdmin = user?.roles?.includes('admin') ?? false;

    const visibleNav = NAV_ITEMS.filter((item) => !item.permission || isAdmin || perms.has(item.permission));

    const toast = typeof page.flash?.toast === 'string' ? page.flash.toast : null;
    const flashError = typeof page.flash?.error === 'string' ? page.flash.error : null;
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);

    function confirmLogout() {
        setLoggingOut(true);
        router.post(
            '/logout',
            {},
            {
                onFinish: () => {
                    setLoggingOut(false);
                    setLogoutOpen(false);
                },
            },
        );
    }

    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
            <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
                <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-4">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-blue-600 text-xs font-semibold text-white">
                        HR
                    </span>
                    <span className="truncate text-sm font-semibold tracking-tight text-slate-900">{appName}</span>
                </div>

                <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
                    {visibleNav.map((item) => {
                        const isActive =
                            item.href !== '#' &&
                            (url === item.href || url.startsWith(item.href + '/') || url.startsWith(item.href + '?'));

                        if (item.href === '#') {
                            return (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between rounded px-3 py-2 text-[13px] font-medium text-slate-400"
                                >
                                    <span>{item.label}</span>
                                    {item.badge && (
                                        <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                                            {item.badge}
                                        </span>
                                    )}
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center justify-between rounded px-3 py-2 text-[13px] font-medium transition-colors duration-100 ${
                                    isActive
                                        ? 'border border-blue-200 bg-blue-50 text-blue-700'
                                        : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                }`}
                            >
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-200 p-3">
                    <div className="mb-2">
                        <p className="truncate text-[13px] font-medium text-slate-900">{user?.name}</p>
                        <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-700">
                            {user?.roles?.[0] ?? 'User'}
                        </span>
                        <button
                            type="button"
                            onClick={() => setPasswordModalOpen(true)}
                            className="cursor-pointer text-xs font-medium text-blue-600 transition-colors duration-100 hover:text-blue-700"
                        >
                            Ganti Password
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => setLogoutOpen(true)}
                        className="w-full cursor-pointer rounded border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
                    <h1 className="text-base font-semibold text-slate-900">{title}</h1>
                    <div className="flex items-center gap-3 text-xs text-slate-600">
                        <a
                            href="mailto:helpdesk@hrms.local?subject=HRMS%20Support"
                            className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                        >
                            Helpdesk
                        </a>
                        <div
                            className="relative inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-500"
                            title="Notifications (Fase 4)"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                            >
                                <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0" />
                            </svg>
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 rounded bg-rose-600 px-1 font-mono text-[10px] font-medium text-white">
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        <span className="hidden font-mono tabular-nums text-slate-500 sm:inline">
                            {user?.roles?.join(' · ')}
                        </span>
                    </div>
                </header>

                <main className="flex-1 p-6">
                    {toast && (
                        <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                            {toast}
                        </div>
                    )}
                    {flashError && (
                        <div
                            role="alert"
                            className="mb-4 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
                        >
                            {flashError}
                        </div>
                    )}
                    {children}
                </main>
            </div>

            <ChangePasswordModal open={passwordModalOpen} onClose={() => setPasswordModalOpen(false)} />

            <ConfirmDialog
                open={logoutOpen}
                title="Konfirmasi Logout"
                description={
                    <>
                        Yakin ingin keluar dari sesi <strong>{user?.email}</strong>?
                    </>
                }
                confirmLabel="Ya, Logout"
                variant="danger"
                loading={loggingOut}
                onConfirm={confirmLogout}
                onCancel={() => setLogoutOpen(false)}
            />
        </div>
    );
}
