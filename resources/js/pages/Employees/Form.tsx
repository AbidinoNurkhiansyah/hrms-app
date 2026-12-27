import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';
import {
    CompensationFields,
    EmergencyFields,
    type EmployeeFormData,
    type EmployeeManagerRef,
    type EmployeeRecord,
    type EmployeeRef,
    EmploymentFields,
    PersonalFields,
} from '../../features/employees';
import AppLayout from '../../layouts/AppLayout';

interface Props {
    employee: EmployeeRecord | null;
    departments: EmployeeRef[];
    positions: EmployeeRef[];
    employmentTypes: EmployeeRef[];
    managers: EmployeeManagerRef[];
    users: EmployeeRef[];
}

type FormTabId = 'personal' | 'employment' | 'compensation' | 'emergency';

const TABS: { id: FormTabId; label: string; description: string; fields: (keyof EmployeeFormData)[] }[] = [
    {
        id: 'personal',
        label: 'Pribadi',
        description: 'Identitas dasar, akun pengguna, dan alamat domisili pegawai.',
        fields: [
            'employee_number',
            'user_id',
            'first_name',
            'last_name',
            'email',
            'phone',
            'mobile',
            'national_id',
            'tax_id',
            'address',
        ],
    },
    {
        id: 'employment',
        label: 'Kepegawaian',
        description: 'Penempatan organisasi, atasan langsung, status, dan masa kontrak.',
        fields: [
            'department_id',
            'position_id',
            'employment_type_id',
            'manager_id',
            'employment_status',
            'join_date',
            'contract_end_date',
            'is_active',
        ],
    },
    {
        id: 'compensation',
        label: 'Kompensasi',
        description: 'Gaji pokok, status pajak PTKP, dan rekening payroll.',
        fields: ['basic_salary', 'ptkp_status', 'bank_name', 'bank_account_number', 'bank_account_name'],
    },
    {
        id: 'emergency',
        label: 'Kontak Darurat',
        description: 'Pihak keluarga atau kerabat yang dapat dihubungi saat darurat.',
        fields: ['emergency_contact_name', 'emergency_contact_relationship', 'emergency_contact_phone'],
    },
];

export default function EmployeeForm({ employee, departments, positions, employmentTypes, managers, users }: Props) {
    const [tab, setTab] = useState<FormTabId>('personal');
    const form = useForm<EmployeeFormData>({
        employee_number: employee?.employee_number ?? '',
        user_id: employee?.user_id ?? null,
        first_name: employee?.first_name ?? '',
        last_name: employee?.last_name ?? '',
        email: employee?.email ?? '',
        phone: employee?.phone ?? '',
        mobile: employee?.mobile ?? '',
        national_id: employee?.national_id ?? '',
        tax_id: employee?.tax_id ?? '',
        ptkp_status: employee?.ptkp_status ?? 'TK/0',
        address: employee?.address ?? '',
        department_id: employee?.department_id ?? null,
        position_id: employee?.position_id ?? null,
        employment_type_id: employee?.employment_type_id ?? null,
        manager_id: employee?.manager_id ?? null,
        join_date: employee?.join_date ?? '',
        contract_end_date: employee?.contract_end_date ?? '',
        employment_status: employee?.employment_status ?? 'probation',
        basic_salary: employee?.basic_salary ?? 0,
        bank_name: employee?.bank_name ?? '',
        bank_account_number: employee?.bank_account_number ?? '',
        bank_account_name: employee?.bank_account_name ?? '',
        emergency_contact_name: employee?.emergency_contact_name ?? '',
        emergency_contact_relationship: employee?.emergency_contact_relationship ?? '',
        emergency_contact_phone: employee?.emergency_contact_phone ?? '',
        is_active: employee?.is_active ?? true,
    });

    const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];

    function submit(e: FormEvent) {
        e.preventDefault();
        if (employee) {
            form.put(`/employees/${employee.id}`);
        } else {
            form.post('/employees');
        }
    }

    return (
        <AppLayout title={employee ? `Edit Pegawai — ${employee.first_name}` : 'Tambah Pegawai'} scrollHeader>
            <Head title={employee ? 'Edit Pegawai' : 'Tambah Pegawai'} />

            <div className="space-y-5">
                <div className="sticky top-0 z-20 -mx-6 -mt-6 border-b border-slate-200 bg-white/95 px-6 pt-3 backdrop-blur-xs">
                    <div className="mb-2 flex items-center justify-between">
                        <Link href="/employees" className="text-xs font-medium text-slate-600 hover:text-slate-900">
                            ← Kembali ke Daftar Pegawai
                        </Link>
                        {employee && (
                            <span className="font-mono text-xs text-slate-400">{employee.employee_number}</span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1">
                        {TABS.map((item) => {
                            const hasError = item.fields.some((field) => Boolean(form.errors[field]));
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setTab(item.id)}
                                    className={`-mb-px inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-b-2 px-4 py-2 text-center text-xs font-medium transition-colors ${
                                        tab === item.id
                                            ? 'border-blue-600 text-blue-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    {hasError && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500" aria-hidden="true" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div className="rounded-md border border-slate-200 bg-white p-6">
                        <div className="mb-5 border-b border-slate-100 pb-3">
                            <h2 className="text-sm font-semibold text-slate-900">{activeTab.label}</h2>
                            <p className="mt-0.5 text-xs text-slate-500">{activeTab.description}</p>
                        </div>

                        {tab === 'personal' && <PersonalFields form={form} users={users} />}
                        {tab === 'employment' && (
                            <EmploymentFields
                                form={form}
                                employeeId={employee?.id}
                                departments={departments}
                                positions={positions}
                                employmentTypes={employmentTypes}
                                managers={managers}
                            />
                        )}
                        {tab === 'compensation' && <CompensationFields form={form} />}
                        {tab === 'emergency' && <EmergencyFields form={form} />}
                    </div>

                    <div className="sticky bottom-4 z-20 flex items-center justify-end gap-2 rounded-md border border-slate-200 bg-white/95 px-4 py-3 shadow-md backdrop-blur-xs">
                        <Link
                            href={employee ? `/employees/${employee.id}` : '/employees'}
                            className="inline-flex h-9 items-center rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan Pegawai'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
