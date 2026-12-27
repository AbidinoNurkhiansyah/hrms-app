import type { InertiaFormProps } from '@inertiajs/react';
import type { EmployeeFormData } from '../types';

const INPUT =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';
const LABEL = 'mb-1 block text-xs font-medium text-slate-700';

export function CompensationFields({ form }: { form: InertiaFormProps<EmployeeFormData> }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label className={LABEL}>Gaji Pokok</label>
                <input
                    type="number"
                    min={0}
                    className={INPUT}
                    value={form.data.basic_salary}
                    onChange={(e) => form.setData('basic_salary', Number(e.target.value))}
                />
            </div>
            <div>
                <label className={LABEL}>Status PTKP</label>
                <input
                    className={INPUT}
                    placeholder="TK/0, K/0..K/3"
                    value={form.data.ptkp_status}
                    onChange={(e) => form.setData('ptkp_status', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>Nama Bank</label>
                <input
                    className={INPUT}
                    value={form.data.bank_name}
                    onChange={(e) => form.setData('bank_name', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>Nomor Rekening</label>
                <input
                    className={INPUT}
                    value={form.data.bank_account_number}
                    onChange={(e) => form.setData('bank_account_number', e.target.value)}
                />
            </div>
            <div className="sm:col-span-2">
                <label className={LABEL}>Nama Pemilik Rekening</label>
                <input
                    className={INPUT}
                    value={form.data.bank_account_name}
                    onChange={(e) => form.setData('bank_account_name', e.target.value)}
                />
            </div>
        </div>
    );
}

export function EmergencyFields({ form }: { form: InertiaFormProps<EmployeeFormData> }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label className={LABEL}>Nama Kontak Darurat</label>
                <input
                    className={INPUT}
                    value={form.data.emergency_contact_name}
                    onChange={(e) => form.setData('emergency_contact_name', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>Hubungan</label>
                <input
                    className={INPUT}
                    value={form.data.emergency_contact_relationship}
                    onChange={(e) => form.setData('emergency_contact_relationship', e.target.value)}
                />
            </div>
            <div className="sm:col-span-2">
                <label className={LABEL}>No. Telepon</label>
                <input
                    className={INPUT}
                    value={form.data.emergency_contact_phone}
                    onChange={(e) => form.setData('emergency_contact_phone', e.target.value)}
                />
            </div>
        </div>
    );
}
