import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import AppLayout from '../../layouts/AppLayout';
import type { SharedProps } from '../../types/auth';

interface APIClientRow {
    id: number;
    name: string;
    client_id: string;
    scopes: string[];
    is_active: boolean;
    last_used_at: string | null;
    created_at: string;
}

interface CreatedSecret {
    name: string;
    client_id: string;
    secret: string;
}

interface ApiClientsIndexProps {
    clients: APIClientRow[];
}

const DEFAULT_SCOPES = ['attendance:ingest', 'directory:read', 'employees:read'];

function parseCreatedSecret(raw: unknown): CreatedSecret | null {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as Record<string, unknown>;
    if (typeof obj.name === 'string' && typeof obj.client_id === 'string' && typeof obj.secret === 'string') {
        return {
            name: obj.name,
            client_id: obj.client_id,
            secret: obj.secret,
        };
    }
    return null;
}

export default function ApiClientsIndex({ clients }: ApiClientsIndexProps) {
    const page = usePage<SharedProps>();
    const flashSecret = parseCreatedSecret(page.flash?.createdSecret);

    const [secretModal, setSecretModal] = useState<CreatedSecret | null>(flashSecret);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (flashSecret) {
            setSecretModal(flashSecret);
            setCopied(false);
        }
    }, [flashSecret?.client_id, flashSecret?.secret]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<APIClientRow | null>(null);
    const [confirmAction, setConfirmAction] = useState<{
        type: 'rotate' | 'delete';
        client: APIClientRow;
    } | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const form = useForm<{
        name: string;
        scopes: string[];
        is_active: boolean;
    }>({
        name: '',
        scopes: ['attendance:ingest'],
        is_active: true,
    });

    function openCreate() {
        setEditing(null);
        form.clearErrors();
        form.setData({
            name: '',
            scopes: ['attendance:ingest'],
            is_active: true,
        });
        setModalOpen(true);
    }

    function openEdit(c: APIClientRow) {
        setEditing(c);
        form.clearErrors();
        form.setData({
            name: c.name,
            scopes: c.scopes ?? [],
            is_active: c.is_active,
        });
        setModalOpen(true);
    }

    function toggleScope(scope: string) {
        const exists = form.data.scopes.includes(scope);
        form.setData('scopes', exists ? form.data.scopes.filter((s) => s !== scope) : [...form.data.scopes, scope]);
    }

    function submitForm(e: React.FormEvent) {
        e.preventDefault();
        if (editing) {
            form.put(`/api-clients/${editing.id}`, {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/api-clients', {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => setModalOpen(false),
            });
        }
    }

    function rotateSecret(c: APIClientRow) {
        setConfirmAction({ type: 'rotate', client: c });
    }

    function deleteClient(c: APIClientRow) {
        setConfirmAction({ type: 'delete', client: c });
    }

    function executeConfirmAction() {
        if (!confirmAction) return;
        setActionLoading(true);
        const onFinish = () => {
            setActionLoading(false);
            setConfirmAction(null);
        };
        if (confirmAction.type === 'rotate') {
            router.post(
                `/api-clients/${confirmAction.client.id}/rotate`,
                {},
                { preserveState: true, preserveScroll: true, onFinish },
            );
        } else {
            router.delete(`/api-clients/${confirmAction.client.id}`, {
                preserveState: true,
                preserveScroll: true,
                onFinish,
            });
        }
    }

    async function copySecret(secret: string) {
        try {
            await navigator.clipboard.writeText(secret);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard API may be unavailable in non-HTTPS contexts...
        }
    }

    return (
        <AppLayout title="API Clients">
            <Head title="API Clients" />

            <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                    Token autentikasi untuk mesin absensi / webhook eksternal (<code>/api/v1</code>).
                </p>
                <button
                    type="button"
                    onClick={openCreate}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-3.5 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                >
                    + Buat API Client
                </button>
            </div>

            <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            <th className="w-12 px-4 py-2.5 text-center">No</th>
                            <th className="px-4 py-2.5">Nama</th>
                            <th className="px-4 py-2.5">Client ID</th>
                            <th className="px-4 py-2.5">Scopes</th>
                            <th className="px-4 py-2.5">Status</th>
                            <th className="px-4 py-2.5">Last Used</th>
                            <th className="px-4 py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[13px]">
                        {clients.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                    Belum ada API client terdaftar.
                                </td>
                            </tr>
                        ) : (
                            clients.map((c, idx) => (
                                <tr key={c.id} className="transition-colors duration-100 hover:bg-slate-50">
                                    <td className="px-4 py-2.5 text-center font-mono text-xs tabular-nums text-slate-400">
                                        {idx + 1}
                                    </td>
                                    <td className="px-4 py-2.5 font-medium text-slate-900">{c.name}</td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{c.client_id}</td>
                                    <td className="px-4 py-2.5">
                                        <div className="flex flex-wrap gap-1">
                                            {(c.scopes ?? []).map((s) => (
                                                <span
                                                    key={s}
                                                    className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700"
                                                >
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-2.5">
                                        <span
                                            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${
                                                c.is_active
                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                    : 'border-slate-200 bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {c.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                                        {c.last_used_at ? new Date(c.last_used_at).toLocaleString('id-ID') : '—'}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="inline-flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(c)}
                                                className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => rotateSecret(c)}
                                                className="cursor-pointer rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
                                            >
                                                Rotate
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteClient(c)}
                                                className="cursor-pointer rounded border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-semibold text-slate-900">
                                {editing ? 'Edit API Client' : 'Buat API Client'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="cursor-pointer text-xs text-slate-500 hover:text-slate-900"
                            >
                                Tutup
                            </button>
                        </div>

                        <form onSubmit={submitForm} className="space-y-3.5">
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
                                    {DEFAULT_SCOPES.map((scope) => (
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
                                    onClick={() => setModalOpen(false)}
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
                    </div>
                </div>
            )}
            {secretModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="secret-modal-title"
                        className="w-full max-w-md rounded-md border border-slate-200 bg-white p-5"
                    >
                        <h2 id="secret-modal-title" className="text-base font-semibold text-slate-900">
                            Secret Baru — {secretModal.name}
                        </h2>
                        <div className="mt-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                            Salin secret ini sekarang. Demi keamanan, secret tidak akan ditampilkan lagi setelah jendela
                            ini ditutup.
                        </div>

                        <div className="mt-4 space-y-2.5">
                            <div>
                                <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                                    Client ID
                                </p>
                                <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900">
                                    {secretModal.client_id}
                                </div>
                            </div>

                            <div>
                                <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                                    Secret
                                </p>
                                <div className="break-all rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900">
                                    {secretModal.secret}
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => copySecret(secretModal.secret)}
                                className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                            >
                                {copied ? 'Tersalin ✓' : 'Salin Secret'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setSecretModal(null)}
                                className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                            >
                                Saya Sudah Menyalin, Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={confirmAction !== null}
                title={confirmAction?.type === 'rotate' ? 'Rotasi Secret' : 'Hapus API Client'}
                description={
                    confirmAction?.type === 'rotate' ? (
                        <>
                            Rotasi secret untuk <strong>{confirmAction.client.name}</strong>? Secret lama akan segera
                            tidak berlaku.
                        </>
                    ) : (
                        <>
                            Hapus API client <strong>{confirmAction?.client.name}</strong>?
                        </>
                    )
                }
                confirmLabel={confirmAction?.type === 'rotate' ? 'Ya, Rotasi' : 'Hapus'}
                variant={confirmAction?.type === 'rotate' ? 'warning' : 'danger'}
                loading={actionLoading}
                onConfirm={executeConfirmAction}
                onCancel={() => setConfirmAction(null)}
            />
        </AppLayout>
    );
}
