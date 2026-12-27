import { useForm } from '@inertiajs/react';
import Modal from '../../../components/Modal';
import type { PositionDepartmentRef, PositionRow } from '../types';
import { formatRupiahInput, parseRupiahInput } from '../utils/salary';

const INPUT_CLASS =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

interface PositionFormModalProps {
    item: PositionRow | null;
    departments: PositionDepartmentRef[];
    onClose: () => void;
}

function SalaryField({
    label,
    value,
    error,
    onChange,
}: {
    label: string;
    value: number | null;
    error?: string;
    onChange: (value: number | null) => void;
}) {
    return (
        <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">{label}</label>
            <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-medium text-slate-400">
                    Rp
                </span>
                <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formatRupiahInput(value)}
                    onChange={(e) => onChange(parseRupiahInput(e.target.value))}
                    className={`${INPUT_CLASS} pl-9 font-mono tabular-nums`}
                />
            </div>
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}

export function PositionFormModal({ item, departments, onClose }: PositionFormModalProps) {
    const form = useForm({
        code: item?.code ?? '',
        name: item?.name ?? '',
        description: item?.description ?? '',
        level: item?.level ?? 1,
        min_salary: item?.min_salary ?? (null as number | null),
        max_salary: item?.max_salary ?? (null as number | null),
        department_id: item?.department_id ?? (null as number | null),
        is_active: item?.is_active ?? true,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const opts = { preserveState: true, preserveScroll: true, onSuccess: onClose };
        if (item) {
            form.put(`/positions/${item.id}`, opts);
        } else {
            form.post('/positions', opts);
        }
    }

    return (
        <Modal title={item ? 'Edit Jabatan' : 'Tambah Jabatan'} onClose={onClose}>
            <form onSubmit={submit} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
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
                        <label className="mb-1 block text-xs font-medium text-slate-700">Level</label>
                        <input
                            type="number"
                            min={1}
                            required
                            value={form.data.level}
                            onChange={(e) => form.setData('level', Number(e.target.value))}
                            className={INPUT_CLASS}
                        />
                    </div>
                </div>
                <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Nama Jabatan</label>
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
                    <label className="mb-1 block text-xs font-medium text-slate-700">Departemen</label>
                    <select
                        value={form.data.department_id ?? ''}
                        onChange={(e) => form.setData('department_id', e.target.value ? Number(e.target.value) : null)}
                        className={INPUT_CLASS}
                    >
                        <option value="">— Semua Departemen —</option>
                        {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <SalaryField
                        label="Gaji Min"
                        value={form.data.min_salary}
                        error={form.errors.min_salary}
                        onChange={(val) => form.setData('min_salary', val)}
                    />
                    <SalaryField
                        label="Gaji Max"
                        value={form.data.max_salary}
                        error={form.errors.max_salary}
                        onChange={(val) => form.setData('max_salary', val)}
                    />
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    Jabatan aktif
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
