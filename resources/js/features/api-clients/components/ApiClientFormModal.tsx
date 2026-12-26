import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';
import { AVAILABLE_SCOPES, type APIClientRow } from '../types';

interface ApiClientFormModalProps {
    client: APIClientRow | null;
    onClose: () => void;
}

export default function ApiClientFormModal({ client, onClose }: ApiClientFormModalProps) {
    const form = useForm({
        name: client?.name ?? '',
        scopes: client ? (client.scopes ?? []) : ['attendance:ingest'],
        is_active: client?.is_active ?? true,
    });

    function toggleScope(scope: string) {
        const exists = form.data.scopes.includes(scope);
        form.setData('scopes', exists ? form.data.scopes.filter((s) => s !== scope) : [...form.data.scopes, scope]);
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const options = { preserveState: true, preserveScroll: true, onSuccess: onClose };
        if (client) {
            form.put(`/api-clients/${client.id}`, options);
        } else {
            form.post('/api-clients', options);
        }
    }

    return (
        <Modal title={client ? 'Edit API Client' : 'Buat API Client'} size="sm" onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Nama Client</label>
                    <input
                        type="text"
                        required
                        placeholder="FP-GATE-AGENT-01"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">Scopes</label>
                    <div className="space-y-1.5 rounded border border-slate-200 bg-slate-50 p-2.5">
                        {AVAILABLE_SCOPES.map((scope) => (
                            <label
                                key={scope}
                                className="flex cursor-pointer items-center gap-2 text-xs text-slate-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={form.data.scopes.includes(scope)}
                                    onChange={() => toggleScope(scope)}
                                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                />
                                <span className="font-mono text-[11px]">{scope}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                    />
                    Client aktif
                </label>

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                        {form.processing ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
