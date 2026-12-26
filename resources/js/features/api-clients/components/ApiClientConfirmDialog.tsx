import { router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '../../../components/ConfirmDialog';
import type { ApiClientConfirmAction } from '../types';

interface ApiClientConfirmDialogProps {
    action: ApiClientConfirmAction | null;
    onClose: () => void;
}

export default function ApiClientConfirmDialog({ action, onClose }: ApiClientConfirmDialogProps) {
    const [loading, setLoading] = useState(false);
    const isRotate = action?.type === 'rotate';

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
        if (action.type === 'rotate') {
            router.post(`/api-clients/${action.client.id}/rotate`, {}, options);
        } else {
            router.delete(`/api-clients/${action.client.id}`, options);
        }
    }

    return (
        <ConfirmDialog
            open={action !== null}
            title={isRotate ? 'Rotasi Secret' : 'Hapus API Client'}
            description={
                isRotate ? (
                    <>
                        Rotasi secret untuk <strong>{action.client.name}</strong>? Secret lama akan segera tidak
                        berlaku.
                    </>
                ) : (
                    <>
                        Hapus API client <strong>{action?.client.name}</strong>?
                    </>
                )
            }
            confirmLabel={isRotate ? 'Ya, Rotasi' : 'Hapus'}
            variant={isRotate ? 'warning' : 'danger'}
            loading={loading}
            onConfirm={execute}
            onCancel={onClose}
        />
    );
}
