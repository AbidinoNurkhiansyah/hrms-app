import type { InertiaFormProps } from '@inertiajs/react';
import type { EmployeeFormData, EmployeeManagerRef, EmployeeRef } from '../types';

const INPUT =
    'h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';
const LABEL = 'mb-1 block text-xs font-medium text-slate-700';

export function PersonalFields({ form, users }: { form: InertiaFormProps<EmployeeFormData>; users: EmployeeRef[] }) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label className={LABEL}>NIK / No. Pegawai *</label>
                <input
                    className={INPUT}
                    required
                    value={form.data.employee_number}
                    onChange={(e) => form.setData('employee_number', e.target.value)}
                />
                {form.errors.employee_number && (
                    <p className="mt-1 text-xs text-rose-600">{form.errors.employee_number}</p>
                )}
            </div>
            <div>
                <label className={LABEL}>Akun User</label>
                <select
                    className={INPUT}
                    value={form.data.user_id ?? ''}
                    onChange={(e) => form.setData('user_id', e.target.value ? Number(e.target.value) : null)}
                >
                    <option value="">— Tidak Terhubung —</option>
                    {users.map((u) => (
                        <option key={u.id} value={u.id}>
                            {u.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label className={LABEL}>Nama Depan *</label>
                <input
                    className={INPUT}
                    required
                    value={form.data.first_name}
                    onChange={(e) => form.setData('first_name', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>Nama Belakang</label>
                <input
                    className={INPUT}
                    value={form.data.last_name}
                    onChange={(e) => form.setData('last_name', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>Email *</label>
                <input
                    type="email"
                    className={INPUT}
                    required
                    value={form.data.email}
                    onChange={(e) => form.setData('email', e.target.value)}
                />
                {form.errors.email && <p className="mt-1 text-xs text-rose-600">{form.errors.email}</p>}
            </div>
            <div>
                <label className={LABEL}>Telepon / HP</label>
                <input
                    className={INPUT}
                    value={form.data.mobile}
                    onChange={(e) => form.setData('mobile', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>No. KTP</label>
                <input
                    className={INPUT}
                    value={form.data.national_id}
                    onChange={(e) => form.setData('national_id', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>NPWP</label>
                <input
                    className={INPUT}
                    value={form.data.tax_id}
                    onChange={(e) => form.setData('tax_id', e.target.value)}
                />
            </div>
            <div className="sm:col-span-2">
                <label className={LABEL}>Alamat</label>
                <textarea
                    rows={2}
                    className="w-full rounded border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={form.data.address}
                    onChange={(e) => form.setData('address', e.target.value)}
                />
            </div>
        </div>
    );
}

export function EmploymentFields({
    form,
    employeeId,
    departments,
    positions,
    employmentTypes,
    managers,
}: {
    form: InertiaFormProps<EmployeeFormData>;
    employeeId?: number;
    departments: EmployeeRef[];
    positions: EmployeeRef[];
    employmentTypes: EmployeeRef[];
    managers: EmployeeManagerRef[];
}) {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label className={LABEL}>Departemen</label>
                <select
                    className={INPUT}
                    value={form.data.department_id ?? ''}
                    onChange={(e) => form.setData('department_id', e.target.value ? Number(e.target.value) : null)}
                >
                    <option value="">— Pilih Departemen —</option>
                    {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label className={LABEL}>Jabatan</label>
                <select
                    className={INPUT}
                    value={form.data.position_id ?? ''}
                    onChange={(e) => form.setData('position_id', e.target.value ? Number(e.target.value) : null)}
                >
                    <option value="">— Pilih Jabatan —</option>
                    {positions.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label className={LABEL}>Tipe Kepegawaian</label>
                <select
                    className={INPUT}
                    value={form.data.employment_type_id ?? ''}
                    onChange={(e) => form.setData('employment_type_id', e.target.value ? Number(e.target.value) : null)}
                >
                    <option value="">— Pilih Tipe —</option>
                    {employmentTypes.map((et) => (
                        <option key={et.id} value={et.id}>
                            {et.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label className={LABEL}>Atasan Langsung</label>
                <select
                    className={INPUT}
                    value={form.data.manager_id ?? ''}
                    onChange={(e) => form.setData('manager_id', e.target.value ? Number(e.target.value) : null)}
                >
                    <option value="">— Tanpa Atasan —</option>
                    {managers
                        .filter((m) => m.id !== employeeId)
                        .map((m) => (
                            <option key={m.id} value={m.id}>
                                {m.first_name} {m.last_name ?? ''}
                            </option>
                        ))}
                </select>
                {form.errors.manager_id && <p className="mt-1 text-xs text-rose-600">{form.errors.manager_id}</p>}
            </div>
            <div>
                <label className={LABEL}>Status Kepegawaian</label>
                <select
                    className={INPUT}
                    value={form.data.employment_status}
                    onChange={(e) => form.setData('employment_status', e.target.value)}
                >
                    <option value="probation">Probation</option>
                    <option value="contract">Contract</option>
                    <option value="active">Active (Tetap)</option>
                    <option value="resigned">Resigned</option>
                    <option value="terminated">Terminated</option>
                    <option value="retired">Retired</option>
                </select>
            </div>
            <div>
                <label className={LABEL}>Tanggal Bergabung</label>
                <input
                    type="date"
                    className={INPUT}
                    value={form.data.join_date}
                    onChange={(e) => form.setData('join_date', e.target.value)}
                />
            </div>
            <div>
                <label className={LABEL}>Akhir Kontrak</label>
                <input
                    type="date"
                    className={INPUT}
                    value={form.data.contract_end_date}
                    onChange={(e) => form.setData('contract_end_date', e.target.value)}
                />
            </div>
            <div className="flex items-end">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(e) => form.setData('is_active', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                    />
                    Pegawai aktif
                </label>
            </div>
        </div>
    );
}
