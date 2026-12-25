import { Head, router } from '@inertiajs/react';
import ChangePasswordModal from '../../components/ChangePasswordModal';
import AppLayout from '../../layouts/AppLayout';

interface ChangePasswordProps {
    mustChangePassword: boolean;
}

export default function ChangePassword({ mustChangePassword }: ChangePasswordProps) {
    return (
        <AppLayout title="Dashboard">
            <Head title="Ganti Password" />
            <ChangePasswordModal
                open
                required={mustChangePassword}
                onClose={mustChangePassword ? undefined : () => router.visit('/dashboard')}
            />
        </AppLayout>
    );
}
