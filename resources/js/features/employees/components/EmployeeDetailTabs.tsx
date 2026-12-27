import type { ReactNode } from 'react';
import type { EmployeeDetail } from '../types';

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
            <dd className={`mt-1 text-sm text-slate-900 ${mono ? 'font-mono text-xs tabular-nums' : ''}`}>
                {value || '—'}
            </dd>
        </div>
    );
}

function InfoSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="rounded-md border border-slate-200 bg-white p-5">
            <h3 className="mb-4 border-b border-slate-100 pb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {title}
            </h3>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>
        </section>
    );
}

export function EmployeeMainInfo({ employee }: { employee: EmployeeDetail }) {
    const managerName = employee.manager
        ? `${employee.manager.first_name} ${employee.manager.last_name ?? ''}`.trim()
        : null;
    const bankAccount = employee.bank_name
        ? [employee.bank_name, employee.bank_account_number].filter(Boolean).join(' — ')
        : null;

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <InfoSection title="Kepegawaian & Kontrak">
                <InfoItem label="Departemen" value={employee.department?.name} />
                <InfoItem label="Jabatan" value={employee.position?.name} />
                <InfoItem label="Tipe Kepegawaian" value={employee.employment_type?.name} />
                <InfoItem label="Atasan Langsung" value={managerName} />
                <InfoItem label="Tanggal Bergabung" value={employee.join_date} mono />
                <InfoItem label="Tanggal Tetap" value={employee.permanent_date} mono />
                <InfoItem label="Akhir Kontrak" value={employee.contract_end_date} mono />
                <InfoItem label="Tanggal Resign / PHK" value={employee.resignation_date} mono />
            </InfoSection>

            <div className="space-y-5">
                <InfoSection title="Kontak & Identitas">
                    <InfoItem label="No. HP" value={employee.mobile} mono />
                    <InfoItem label="Status PTKP" value={employee.ptkp_status} mono />
                    <InfoItem label="No. KTP (NIK)" value={employee.national_id} mono />
                    <InfoItem label="NPWP" value={employee.tax_id} mono />
                </InfoSection>

                <InfoSection title="Kompensasi & Payroll">
                    <InfoItem label="Gaji Pokok" value={`Rp ${employee.basic_salary.toLocaleString('id-ID')}`} mono />
                    <InfoItem label="Rekening Bank" value={bankAccount} mono />
                </InfoSection>
            </div>
        </div>
    );
}
