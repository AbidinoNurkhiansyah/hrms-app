import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';

interface RoleCreateModalProps {
    onClose: () => void;
}

export default function RoleCreateModal({ onClose }: RoleCreateModalProps) {
    const form = useForm({ name: '', description: '' });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.post('/roles', { preserveState: true, preserveScroll: true, onSuccess: onClose });
    }

    return (
        <Modal title="Tambah Role" size="sm" onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Nama Role</label>
                    <input
                        type="text"
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Deskripsi</label>
                    <textarea
                        rows={3}
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                        className="w-full rounded border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    {form.errors.description && <p className="mt-1 text-xs text-rose-600">{form.errors.description}</p>}
                </div>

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
