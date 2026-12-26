import { router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../../components/ConfirmDialog';
import type { Role } from '../types';

interface RoleDeleteDialogProps {
    role: Role | null;
    onClose: () => void;
}

export default function RoleDeleteDialog({ role, onClose }: RoleDeleteDialogProps) {
    const [loading, setLoading] = useState(false);

    function execute() {
        if (!role) return;
        setLoading(true);
        router.delete(`/roles/${role.id}`, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setLoading(false);
                onClose();
            },
        });
    }

    return (
        <ConfirmDialog
            open={role !== null}
            title="Hapus Role"
            description={
                <>
                    Hapus role <strong>{role?.name}</strong>?
                </>
            }
            confirmLabel="Hapus"
            variant="danger"
            loading={loading}
            onConfirm={execute}
            onCancel={onClose}
        />
    );
}
