import { router, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import ConfirmDialog from '../../../components/ConfirmDialog';
import Modal from '../../../components/Modal';
import type { EmployeeDocumentItem } from '../types';

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

const DOCUMENT_TYPES = [
    { value: 'ktp', label: 'KTP' },
    { value: 'npwp', label: 'NPWP' },
    { value: 'kk', label: 'Kartu Keluarga (KK)' },
    { value: 'bpjs', label: 'BPJS' },
    { value: 'contract', label: 'Kontrak Kerja' },
    { value: 'certificate', label: 'Ijazah / Sertifikat' },
    { value: 'other', label: 'Lainnya' },
] as const;

function UploadDocumentModal({ employeeId, onClose }: { employeeId: number; onClose: () => void }) {
    const form = useForm<{
        document_type: string;
        document_number: string;
        expires_at: string;
        file: File | null;
    }>({
        document_type: 'ktp',
        document_number: '',
        expires_at: '',
        file: null,
    });

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        form.post(`/employees/${employeeId}/documents`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: onClose,
        });
    }

    return (
        <Modal title="Upload Dokumen Pegawai" size="md" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="doc-type" className="mb-1 block text-xs font-medium text-slate-700">
                        Jenis Dokumen *
                    </label>
                    <select
                        id="doc-type"
                        value={form.data.document_type}
                        onChange={(e) => form.setData('document_type', e.target.value)}
                        className={INPUT_CLASS}
                    >
                        {DOCUMENT_TYPES.map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                    {form.errors.document_type && (
                        <p className="mt-1 text-xs text-rose-600">{form.errors.document_type}</p>
                    )}
                </div>

                <div>
                    <label htmlFor="doc-number" className="mb-1 block text-xs font-medium text-slate-700">
                        Nomor Dokumen
                    </label>
                    <input
                        id="doc-number"
                        type="text"
                        value={form.data.document_number}
                        onChange={(e) => form.setData('document_number', e.target.value)}
                        className={INPUT_CLASS}
                    />
                </div>

                <div>
                    <label htmlFor="doc-expires" className="mb-1 block text-xs font-medium text-slate-700">
                        Tanggal Kedaluwarsa
                    </label>
                    <input
                        id="doc-expires"
                        type="date"
                        value={form.data.expires_at}
                        onChange={(e) => form.setData('expires_at', e.target.value)}
                        className={INPUT_CLASS}
                    />
                    {form.errors.expires_at && <p className="mt-1 text-xs text-rose-600">{form.errors.expires_at}</p>}
                </div>

                <div>
                    <label htmlFor="doc-file" className="mb-1 block text-xs font-medium text-slate-700">
                        File (PDF, JPG, PNG — maks. 5MB) *
                    </label>
                    <input
                        id="doc-file"
                        type="file"
                        required
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => form.setData('file', e.target.files?.[0] ?? null)}
                        className="block w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded file:border file:border-slate-200 file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-100"
                    />
                    {form.errors.file && <p className="mt-1 text-xs text-rose-600">{form.errors.file}</p>}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={form.processing}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={form.processing || !form.data.file}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {form.processing ? 'Mengunggah...' : 'Upload'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export function EmployeeDocumentsTable({
    employeeId,
    documents,
    canEdit = false,
}: {
    employeeId: number;
    documents: EmployeeDocumentItem[];
    canEdit?: boolean;
}) {
    const [uploadOpen, setUploadOpen] = useState(false);
    const [deleting, setDeleting] = useState<EmployeeDocumentItem | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    function confirmDelete() {
        if (!deleting) return;
        setDeleteLoading(true);
        router.delete(`/employees/${employeeId}/documents/${deleting.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleteLoading(false);
                setDeleting(null);
            },
        });
    }

    return (
        <div className="space-y-3">
            {canEdit && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => setUploadOpen(true)}
                        className="h-8 cursor-pointer rounded bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700"
                    >
                        + Upload Dokumen
                    </button>
                </div>
            )}

            <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-2.5">Jenis</th>
                            <th className="px-4 py-2.5">Nomor</th>
                            <th className="px-4 py-2.5">Kedaluwarsa</th>
                            <th className="px-4 py-2.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {documents.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-400">
                                    Belum ada dokumen terunggah.
                                </td>
                            </tr>
                        ) : (
                            documents.map((doc) => (
                                <tr key={doc.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-2.5 font-medium uppercase text-slate-900">
                                        {doc.document_type}
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                        {doc.document_number ?? '—'}
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                                        {doc.expires_at ?? '—'}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="inline-flex gap-1.5">
                                            <a
                                                href={`/employees/${employeeId}/documents/${doc.id}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Lihat
                                            </a>
                                            <a
                                                href={`/employees/${employeeId}/documents/${doc.id}/download`}
                                                className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Download
                                            </a>
                                            {canEdit && (
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleting(doc)}
                                                    className="cursor-pointer rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {uploadOpen && <UploadDocumentModal employeeId={employeeId} onClose={() => setUploadOpen(false)} />}

            <ConfirmDialog
                open={deleting !== null}
                title="Hapus Dokumen"
                description={
                    <>
                        Hapus dokumen <strong className="uppercase">{deleting?.document_type}</strong>
                        {deleting?.document_number ? ` (${deleting.document_number})` : ''}?
                    </>
                }
                confirmLabel="Hapus"
                variant="danger"
                loading={deleteLoading}
                onConfirm={confirmDelete}
                onCancel={() => setDeleting(null)}
            />
        </div>
    );
}
