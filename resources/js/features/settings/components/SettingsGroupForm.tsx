import { useForm } from '@inertiajs/react';

export const SETTING_GROUPS = [
    {
        id: 'company',
        label: 'Perusahaan',
        fields: [{ key: 'company.name', label: 'Nama Perusahaan', fallback: 'HRMS' }],
    },
    {
        id: 'payroll',
        label: 'Payroll',
        fields: [
            { key: 'payroll.cutoff_day', label: 'Tanggal Cutoff Payroll', fallback: 25 },
            { key: 'payroll.overtime_divisor', label: 'Divisor Lembur (Jam)', fallback: 173 },
        ],
    },
    {
        id: 'attendance',
        label: 'Absensi',
        fields: [{ key: 'attendance.late_tolerance_minutes', label: 'Toleransi Keterlambatan (Menit)', fallback: 15 }],
    },
    {
        id: 'helpdesk',
        label: 'Helpdesk',
        fields: [{ key: 'helpdesk.whatsapp', label: 'Nomor WhatsApp Helpdesk', fallback: '' }],
    },
] as const;

export function SettingsGroupForm({
    group,
    fields,
    initialValues,
}: {
    group: string;
    fields: readonly { key: string; label: string; fallback: string | number }[];
    initialValues: Record<string, string | number>;
}) {
    const form = useForm<{ group: string; values: Record<string, string | number> }>({ group, values: initialValues });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.put('/settings', { preserveState: true, preserveScroll: true });
    }

    return (
        <form onSubmit={submit} className="max-w-lg space-y-4 rounded-md border border-slate-200 bg-white p-5">
            {fields.map((f) => (
                <div key={f.key}>
                    <label className="mb-1 block text-xs font-medium text-slate-700">{f.label}</label>
                    <input
                        type={typeof f.fallback === 'number' ? 'number' : 'text'}
                        value={String(form.data.values[f.key] ?? '')}
                        onChange={(e) =>
                            form.setData('values', {
                                ...form.data.values,
                                [f.key]: typeof f.fallback === 'number' ? Number(e.target.value) : e.target.value,
                            })
                        }
                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    />
                    <p className="mt-1 font-mono text-[11px] text-slate-400">{f.key}</p>
                </div>
            ))}
            <div className="pt-2">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                    {form.processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
            </div>
        </form>
    );
}
