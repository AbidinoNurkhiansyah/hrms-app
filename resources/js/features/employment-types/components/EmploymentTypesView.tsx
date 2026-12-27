import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/StatusBadge';
import type { EmploymentTypeRow } from '../types';

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

export function EmploymentTypesTable({
    employmentTypes,
    canManage,
    onEdit,
    onDelete,
}: {
    employmentTypes: EmploymentTypeRow[];
    canManage: boolean;
    onEdit: (item: EmploymentTypeRow) => void;
    onDelete: (item: EmploymentTypeRow) => void;
}) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Kode</th>
                        <th className="px-4 py-2.5">Nama</th>
                        <th className="px-4 py-2.5">Tetap</th>
                        <th className="px-4 py-2.5">Payroll</th>
                        <th className="px-4 py-2.5">Durasi (bln)</th>
                        <th className="px-4 py-2.5">Status</th>
                        {canManage && <th className="px-4 py-2.5 text-right">Aksi</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {employmentTypes.length === 0 ? (
                        <tr>
                            <td colSpan={canManage ? 7 : 6} className="px-4 py-8 text-center text-sm text-slate-400">
                                Belum ada tipe kepegawaian terdaftar.
                            </td>
                        </tr>
                    ) : (
                        employmentTypes.map((et) => (
                            <tr key={et.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-mono text-xs text-slate-700">{et.code}</td>
                                <td className="px-4 py-2.5 font-medium text-slate-900">{et.name}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">
                                    {et.is_permanent ? 'Ya' : 'Tidak'}
                                </td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">
                                    {et.include_in_payroll ? 'Ya' : 'Tidak'}
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-600">
                                    {et.contract_duration_months ?? '—'}
                                </td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge tone={et.is_active ? 'success' : 'neutral'}>
                                        {et.is_active ? 'Active' : 'Inactive'}
                                    </StatusBadge>
                                </td>
                                {canManage && (
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="inline-flex gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(et)}
                                                className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(et)}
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

export function EmploymentTypeFormModal({ item, onClose }: { item: EmploymentTypeRow | null; onClose: () => void }) {
    const form = useForm({
        code: item?.code ?? '',
        name: item?.name ?? '',
        description: item?.description ?? '',
        is_permanent: item?.is_permanent ?? false,
        include_in_payroll: item?.include_in_payroll ?? true,
        contract_duration_months: item?.contract_duration_months ?? (null as number | null),
        is_active: item?.is_active ?? true,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const opts = { preserveState: true, preserveScroll: true, onSuccess: onClose };
        if (item) {
            form.put(`/employment-types/${item.id}`, opts);
        } else {
            form.post('/employment-types', opts);
        }
    }

    return (
        <Modal title={item ? 'Edit Tipe Kepegawaian' : 'Tambah Tipe Kepegawaian'} size="sm" onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Kode</label>
                    <input
                        type="text"
                        required
                        placeholder="PERM"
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
                    <label className="mb-1 block text-xs font-medium text-slate-700">Durasi Kontrak (bulan)</label>
                    <input
                        type="number"
                        value={form.data.contract_duration_months ?? ''}
                        onChange={(e) =>
                            form.setData('contract_duration_months', e.target.value ? Number(e.target.value) : null)
                        }
                        className={INPUT_CLASS}
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.is_permanent}
                            onChange={(e) => form.setData('is_permanent', e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                        />
                        Pegawai tetap
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.include_in_payroll}
                            onChange={(e) => form.setData('include_in_payroll', e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                        />
                        Ikut perhitungan payroll
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                        <input
                            type="checkbox"
                            checked={form.data.is_active}
                            onChange={(e) => form.setData('is_active', e.target.checked)}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                        />
                        Aktif
                    </label>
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
