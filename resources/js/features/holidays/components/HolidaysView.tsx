import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';
import StatusBadge from '../../../components/StatusBadge';
import type { HolidayRow } from '../types';

const TYPE_LABELS: Record<HolidayRow['type'], string> = {
    national: 'Nasional',
    company: 'Perusahaan',
    collective_leave: 'Cuti Bersama',
};

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

export function HolidaysTable({
    holidays,
    onEdit,
    onDelete,
}: {
    holidays: HolidayRow[];
    onEdit: (item: HolidayRow) => void;
    onDelete: (item: HolidayRow) => void;
}) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Tanggal</th>
                        <th className="px-4 py-2.5">Nama</th>
                        <th className="px-4 py-2.5">Tipe</th>
                        <th className="px-4 py-2.5">Berulang</th>
                        <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {holidays.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                                Belum ada hari libur terdaftar.
                            </td>
                        </tr>
                    ) : (
                        holidays.map((h) => (
                            <tr key={h.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-700">{h.date}</td>
                                <td className="px-4 py-2.5 font-medium text-slate-900">{h.name}</td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge
                                        tone={
                                            h.type === 'national'
                                                ? 'danger'
                                                : h.type === 'collective_leave'
                                                  ? 'warning'
                                                  : 'neutral'
                                        }
                                    >
                                        {TYPE_LABELS[h.type] ?? h.type}
                                    </StatusBadge>
                                </td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">
                                    {h.is_recurring ? 'Tahunan' : 'Sekali'}
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                    <div className="inline-flex gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onEdit(h)}
                                            className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(h)}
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
    );
}

export function HolidayFormModal({ item, onClose }: { item: HolidayRow | null; onClose: () => void }) {
    const form = useForm({
        date: item?.date ?? '',
        name: item?.name ?? '',
        type: item?.type ?? 'national',
        is_recurring: item?.is_recurring ?? false,
        description: item?.description ?? '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const opts = { preserveState: true, preserveScroll: true, onSuccess: onClose };
        if (item) {
            form.put(`/holidays/${item.id}`, opts);
        } else {
            form.post('/holidays', opts);
        }
    }

    return (
        <Modal title={item ? 'Edit Hari Libur' : 'Tambah Hari Libur'} size="sm" onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Tanggal</label>
                    <input
                        type="date"
                        required
                        value={form.data.date}
                        onChange={(e) => form.setData('date', e.target.value)}
                        className={INPUT_CLASS}
                    />
                    {form.errors.date && <p className="mt-1 text-xs text-rose-600">{form.errors.date}</p>}
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Nama Hari Libur</label>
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
                    <label className="mb-1 block text-xs font-medium text-slate-700">Tipe</label>
                    <select
                        value={form.data.type}
                        onChange={(e) => form.setData('type', e.target.value as HolidayRow['type'])}
                        className={INPUT_CLASS}
                    >
                        <option value="national">Nasional</option>
                        <option value="company">Perusahaan</option>
                        <option value="collective_leave">Cuti Bersama</option>
                    </select>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_recurring}
                        onChange={(e) => form.setData('is_recurring', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    Berulang setiap tahun
                </label>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Keterangan</label>
                    <textarea
                        rows={2}
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                        className="w-full rounded border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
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
