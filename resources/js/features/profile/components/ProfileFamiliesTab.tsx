import StatusBadge from '../../../components/StatusBadge';
import { formatDate, GENDER_LABEL } from '../format';
import type { ProfileFamilyRow } from '../types';

export function ProfileFamiliesTab({ families }: { families: ProfileFamilyRow[] }) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Nama</th>
                        <th className="px-4 py-2.5">Hubungan</th>
                        <th className="px-4 py-2.5">Jenis Kelamin</th>
                        <th className="px-4 py-2.5">Tanggal Lahir</th>
                        <th className="px-4 py-2.5">No. KTP</th>
                        <th className="px-4 py-2.5">Tanggungan</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {families.length === 0 ? (
                        <tr>
                            <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                                Belum ada data anggota keluarga yang tercatat.
                            </td>
                        </tr>
                    ) : (
                        families.map((member) => (
                            <tr key={member.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-medium text-slate-900">{member.name}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">{member.relationship}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">
                                    {member.gender ? (GENDER_LABEL[member.gender] ?? member.gender) : '—'}
                                </td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">
                                    {formatDate(member.date_of_birth)}
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs text-slate-600">
                                    {member.national_id ?? '—'}
                                </td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge tone={member.is_dependent ? 'success' : 'neutral'}>
                                        {member.is_dependent ? 'Ya' : 'Tidak'}
                                    </StatusBadge>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
