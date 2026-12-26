import { router, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import { ChangePasswordModal } from '../features/auth';
import { usePermissions } from '../hooks/usePermissions';
import type { SharedProps } from '../types/auth';
import FlashMessages from './FlashMessages';
import Header from './Header';
import { NAV_ITEMS } from './navigation';
import Sidebar from './Sidebar';

export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const page = usePage<SharedProps>();
    const { user, can } = usePermissions();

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
            <Sidebar
                appName={page.props.name || 'HRMS'}
                user={user}
                items={NAV_ITEMS.filter((item) => !item.permission || can(item.permission))}
                url={page.url}
                onChangePassword={() => setPasswordModalOpen(true)}
                onLogout={() => setLogoutOpen(true)}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <Header title={title} user={user} unreadCount={page.props.unread_notifications_count ?? 0} />
                <main className="flex-1 p-6">
                    <FlashMessages />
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
