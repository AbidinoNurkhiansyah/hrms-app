import type { ReactNode } from 'react';
import StatusBadge from '../../../components/StatusBadge';
import {
    EMPLOYMENT_STATUS,
    formatBirthInfo,
    formatDate,
    formatFullName,
    GENDER_LABEL,
    getInitials,
    MARITAL_LABEL,
} from '../format';
import type { ProfileEmployee } from '../types';

function InfoItem({
    label,
    value,
    mono = false,
    wide = false,
}: {
    label: string;
    value?: string | null;
    mono?: boolean;
    wide?: boolean;
}) {
    return (
        <div className={wide ? 'sm:col-span-2' : undefined}>
            <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{label}</dt>
            <dd className={`mt-0.5 text-sm text-slate-900 ${mono ? 'font-mono text-xs' : ''}`}>{value || '—'}</dd>
        </div>
    );
}

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-md border border-slate-200 bg-white p-5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">{title}</h3>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</dl>
        </section>
    );
}

export function ProfileHeaderCard({ employee }: { employee: ProfileEmployee }) {
    const status = EMPLOYMENT_STATUS[employee.employment_status];
    const managerName = employee.manager
        ? formatFullName(employee.manager.first_name, employee.manager.last_name)
        : null;

    return (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center gap-4 p-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-semibold text-white">
                    {getInitials(employee.first_name, employee.last_name)}
                </div>
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-slate-900">
                            {formatFullName(employee.first_name, employee.last_name)}
                        </h2>
                        <StatusBadge tone={status?.tone ?? 'neutral'}>
                            {status?.label ?? employee.employment_status}
                        </StatusBadge>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                        {employee.employee_number} · {employee.email}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                        {employee.position?.name ?? '—'} · {employee.department?.name ?? '—'}
                    </p>
                </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:grid-cols-4">
                <InfoItem label="Tipe Kepegawaian" value={employee.employment_type?.name} />
                <InfoItem label="Tanggal Bergabung" value={formatDate(employee.join_date)} />
                <InfoItem label="Atasan Langsung" value={managerName} />
                <InfoItem label="Status PTKP" value={employee.ptkp_status} />
            </dl>
        </div>
    );
}

export function ProfilePersonalTab({ employee }: { employee: ProfileEmployee }) {
    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <InfoCard title="Identitas Pribadi">
                <InfoItem label="Nama Lengkap" value={formatFullName(employee.first_name, employee.last_name)} />
                <InfoItem
                    label="Tempat, Tanggal Lahir"
                    value={formatBirthInfo(employee.place_of_birth, employee.date_of_birth)}
                />
                <InfoItem
                    label="Jenis Kelamin"
                    value={employee.gender ? (GENDER_LABEL[employee.gender] ?? employee.gender) : null}
                />
                <InfoItem label="Agama" value={employee.religion} />
                <InfoItem label="Golongan Darah" value={employee.blood_type} />
                <InfoItem
                    label="Status Pernikahan"
                    value={
                        employee.marital_status
                            ? (MARITAL_LABEL[employee.marital_status] ?? employee.marital_status)
                            : null
                    }
                />
                <InfoItem label="No. KTP (NIK)" value={employee.national_id} mono />
                <InfoItem label="NPWP" value={employee.tax_id} mono />
            </InfoCard>

            <InfoCard title="Kontak & Alamat">
                <InfoItem label="Email" value={employee.email} />
                <InfoItem label="No. HP" value={employee.mobile} mono />
                <InfoItem label="Telepon Rumah" value={employee.phone} mono />
                <InfoItem label="Negara" value={employee.country} />
                <InfoItem label="Alamat Lengkap" value={employee.address} wide />
                <InfoItem label="Kota / Kabupaten" value={employee.city} />
                <InfoItem label="Provinsi" value={employee.state} />
                <InfoItem label="Kode Pos" value={employee.postal_code} mono />
            </InfoCard>
        </div>
    );
}

export function ProfileEmploymentTab({ employee }: { employee: ProfileEmployee }) {
    const status = EMPLOYMENT_STATUS[employee.employment_status];
    const managerName = employee.manager
        ? formatFullName(employee.manager.first_name, employee.manager.last_name)
        : null;

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <InfoCard title="Detail Kepegawaian">
                <InfoItem label="Nomor Pegawai" value={employee.employee_number} mono />
                <InfoItem label="Status Kepegawaian" value={status?.label ?? employee.employment_status} />
                <InfoItem label="Departemen" value={employee.department?.name} />
                <InfoItem label="Jabatan" value={employee.position?.name} />
                <InfoItem label="Tipe Kepegawaian" value={employee.employment_type?.name} />
                <InfoItem label="Atasan Langsung" value={managerName} />
                <InfoItem label="Tanggal Bergabung" value={formatDate(employee.join_date)} />
                <InfoItem label="Tanggal Tetap" value={formatDate(employee.permanent_date)} />
                <InfoItem label="Mulai Kontrak" value={formatDate(employee.contract_start_date)} />
                <InfoItem label="Akhir Kontrak" value={formatDate(employee.contract_end_date)} />
            </InfoCard>

            <div className="space-y-5">
                <InfoCard title="Rekening Bank (Payroll)">
                    <InfoItem label="Nama Bank" value={employee.bank_name} />
                    <InfoItem label="No. Rekening" value={employee.bank_account_number} mono />
                    <InfoItem label="Nama Pemilik Rekening" value={employee.bank_account_name} wide />
                </InfoCard>

                <InfoCard title="Kontak Darurat">
                    <InfoItem label="Nama Kontak" value={employee.emergency_contact_name} />
                    <InfoItem label="Hubungan" value={employee.emergency_contact_relationship} />
                    <InfoItem label="No. Telepon" value={employee.emergency_contact_phone} mono />
                </InfoCard>
            </div>
        </div>
    );
}
