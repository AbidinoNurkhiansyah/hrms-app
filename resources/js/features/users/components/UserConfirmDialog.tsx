import { router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../../components/ConfirmDialog';
import type { UserConfirmAction } from '../types';

interface UserConfirmDialogProps {
    action: UserConfirmAction | null;
    onClose: () => void;
}

export default function UserConfirmDialog({ action, onClose }: UserConfirmDialogProps) {
    const [loading, setLoading] = useState(false);
    const isUnlock = action?.type === 'unlock';

    function execute() {
        if (!action) return;
        setLoading(true);
        const options = {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setLoading(false);
                onClose();
            },
        };
        if (action.type === 'unlock') {
            router.post(`/users/${action.user.id}/unlock`, {}, options);
        } else {
            router.delete(`/users/${action.user.id}`, options);
        }
    }

    return (
        <ConfirmDialog
            open={action !== null}
            title={isUnlock ? 'Buka Kunci Akun' : 'Hapus User'}
            description={
                isUnlock ? (
                    <>
                        Buka kunci akun <strong>{action.user.name}</strong> ({action.user.email}) dan reset percobaan
                        login gagal?
                    </>
                ) : (
                    <>
                        Hapus user <strong>{action?.user.name}</strong> ({action?.user.email})?
                    </>
                )
            }
            confirmLabel={isUnlock ? 'Ya, Unlock' : 'Hapus'}
            variant={isUnlock ? 'warning' : 'danger'}
            loading={loading}
            onConfirm={execute}
            onCancel={onClose}
        />
    );
}
