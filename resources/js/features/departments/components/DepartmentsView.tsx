import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/StatusBadge';
import type { DepartmentRow } from '../types';

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

export function DepartmentsTable({
    departments,
    canManage,
    onEdit,
    onDelete,
}: {
    departments: DepartmentRow[];
    canManage: boolean;
    onEdit: (item: DepartmentRow) => void;
    onDelete: (item: DepartmentRow) => void;
}) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Kode</th>
                        <th className="px-4 py-2.5">Nama</th>
                        <th className="px-4 py-2.5">Parent</th>
                        <th className="px-4 py-2.5">Tipe</th>
                        <th className="px-4 py-2.5">Status</th>
                        {canManage && <th className="px-4 py-2.5 text-right">Aksi</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {departments.length === 0 ? (
                        <tr>
                            <td colSpan={canManage ? 6 : 5} className="px-4 py-8 text-center text-sm text-slate-400">
                                Belum ada departemen terdaftar.
                            </td>
                        </tr>
                    ) : (
                        departments.map((d) => (
                            <tr key={d.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-mono text-xs text-slate-700">{d.code}</td>
                                <td className="px-4 py-2.5 font-medium text-slate-900">{d.name}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">{d.parent?.name ?? '—'}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">{d.type || '—'}</td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge tone={d.is_active ? 'success' : 'neutral'}>
                                        {d.is_active ? 'Active' : 'Inactive'}
                                    </StatusBadge>
                                </td>
                                {canManage && (
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="inline-flex gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(d)}
                                                className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(d)}
                                                className="cursor-pointer rounded border border-rose-200 bg-white px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export function DepartmentFormModal({
    item,
    departments,
    onClose,
}: {
    item: DepartmentRow | null;
    departments: DepartmentRow[];
    onClose: () => void;
}) {
    const form = useForm({
        code: item?.code ?? '',
        name: item?.name ?? '',
        type: item?.type ?? '',
        description: item?.description ?? '',
        parent_id: item?.parent_id ?? (null as number | null),
        is_active: item?.is_active ?? true,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const opts = { preserveState: true, preserveScroll: true, onSuccess: onClose };
        if (item) {
            form.put(`/departments/${item.id}`, opts);
        } else {
            form.post('/departments', opts);
        }
    }

    const parentOptions = departments.filter((d) => d.id !== item?.id);

    return (
        <Modal title={item ? 'Edit Departemen' : 'Tambah Departemen'} size="sm" onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Kode</label>
                    <input
                        type="text"
                        required
                        value={form.data.code}
                        onChange={(e) => form.setData('code', e.target.value)}
                        className={INPUT_CLASS}
                    />
                    {form.errors.code && <p className="mt-1 text-xs text-rose-600">{form.errors.code}</p>}
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Nama</label>
                    <input
                        type="text"
                        required
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className={INPUT_CLASS}
                    />
                    {form.errors.name && <p className="mt-1 text-xs text-rose-600">{form.errors.name}</p>}
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Parent Departemen</label>
                    <select
                        value={form.data.parent_id ?? ''}
                        onChange={(e) => form.setData('parent_id', e.target.value ? Number(e.target.value) : null)}
                        className={INPUT_CLASS}
                    >
                        <option value="">— Root (Tanpa Parent) —</option>
                        {parentOptions.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.name} ({d.code})
                            </option>
                        ))}
                    </select>
                    {form.errors.parent_id && <p className="mt-1 text-xs text-rose-600">{form.errors.parent_id}</p>}
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Tipe (opsional)</label>
                    <input
                        type="text"
                        placeholder="directorate / division / unit"
                        value={form.data.type}
                        onChange={(e) => form.setData('type', e.target.value)}
                        className={INPUT_CLASS}
                    />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    Departemen aktif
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
