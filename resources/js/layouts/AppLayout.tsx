import { router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import { ChangePasswordModal } from '../features/auth';
import { usePermissions } from '../hooks/usePermissions';
import type { SharedProps } from '../types/auth';
import FlashMessages from './FlashMessages';
import Header from './Header';
import { filterNavSections } from './navigation';
import Sidebar from './Sidebar';

export default function AppLayout({
    title,
    scrollHeader = false,
    children,
}: {
    title: string;
    scrollHeader?: boolean;
    children: ReactNode;
}) {
    const page = usePage<SharedProps>();
    const { user, can } = usePermissions();

    const [logoutOpen, setLogoutOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        try {
            return localStorage.getItem('sidebar:collapsed') === '1';
        } catch {
            return false;
        }
    });

    function toggleSidebar() {
        setSidebarCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem('sidebar:collapsed', next ? '1' : '0');
            } catch {
                // Ignore storage quota / private mode errors.
            }
            return next;
        });
    }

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
        <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
            <Sidebar
                appName={page.props.name || 'HRMS'}
                user={user}
                sections={filterNavSections(can)}
                url={page.url}
                collapsed={sidebarCollapsed}
                onToggle={toggleSidebar}
                onChangePassword={() => setPasswordModalOpen(true)}
                onLogout={() => setLogoutOpen(true)}
            />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                {scrollHeader ? (
                    <div className="min-h-0 flex-1 overflow-y-auto">
                        <Header title={title} user={user} unreadCount={page.props.unread_notifications_count ?? 0} />
                        <main className="p-6">
                            <FlashMessages />
                            {children}
                        </main>
                    </div>
                ) : (
                    <>
                        <Header title={title} user={user} unreadCount={page.props.unread_notifications_count ?? 0} />
                        <main className="min-h-0 flex-1 overflow-y-auto p-6">
                            <FlashMessages />
                            {children}
                        </main>
                    </>
                )}
            </div>

            {passwordModalOpen && <ChangePasswordModal open onClose={() => setPasswordModalOpen(false)} />}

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
