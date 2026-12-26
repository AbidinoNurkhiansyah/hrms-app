import { Head } from '@inertiajs/react';
import { useState } from 'react';
import {
    type APIClientRow,
    type ApiClientConfirmAction,
    ApiClientConfirmDialog,
    ApiClientFormModal,
    ApiClientsTable,
    SecretModal,
    useCreatedSecret,
} from '../../features/api-clients';
import AppLayout from '../../layouts/AppLayout';

interface ApiClientsIndexProps {
    clients: APIClientRow[];
}

export default function ApiClientsIndex({ clients }: ApiClientsIndexProps) {
    const { secret, dismiss } = useCreatedSecret();
    const [formTarget, setFormTarget] = useState<{ client: APIClientRow | null } | null>(null);
    const [confirmAction, setConfirmAction] = useState<ApiClientConfirmAction | null>(null);

    return (
        <AppLayout title="API Clients">
            <Head title="API Clients" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                    Token autentikasi untuk mesin absensi / webhook eksternal (<code>/api/v1</code>).
                </p>
                <button
                    type="button"
                    onClick={() => setFormTarget({ client: null })}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                >
                    + Buat API Client
                </button>
            </div>

            <ApiClientsTable
                clients={clients}
                onEdit={(client) => setFormTarget({ client })}
                onRotate={(client) => setConfirmAction({ type: 'rotate', client })}
                onDelete={(client) => setConfirmAction({ type: 'delete', client })}
            />

            {formTarget && <ApiClientFormModal client={formTarget.client} onClose={() => setFormTarget(null)} />}

            {secret && <SecretModal key={`${secret.client_id}:${secret.secret}`} secret={secret} onClose={dismiss} />}

            <ApiClientConfirmDialog action={confirmAction} onClose={() => setConfirmAction(null)} />
        </AppLayout>
    );
}
