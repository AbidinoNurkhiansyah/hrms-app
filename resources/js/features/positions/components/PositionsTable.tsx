import StatusBadge from '../../../components/StatusBadge';
import type { PositionRow } from '../types';
import { formatRupiah } from '../utils/salary';

interface PositionsTableProps {
    positions: PositionRow[];
    canManage: boolean;
    hasFilter?: boolean;
    onEdit: (item: PositionRow) => void;
    onDelete: (item: PositionRow) => void;
}

export function PositionsTable({ positions, canManage, hasFilter = false, onEdit, onDelete }: PositionsTableProps) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2.5">Kode</th>
                        <th className="px-4 py-2.5">Nama</th>
                        <th className="px-4 py-2.5">Departemen</th>
                        <th className="px-4 py-2.5">Level</th>
                        <th className="px-4 py-2.5">Rentang Gaji</th>
                        <th className="px-4 py-2.5">Status</th>
                        {canManage && <th className="px-4 py-2.5 text-right">Aksi</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {positions.length === 0 ? (
                        <tr>
                            <td colSpan={canManage ? 7 : 6} className="px-4 py-8 text-center text-sm text-slate-400">
                                {hasFilter
                                    ? 'Tidak ada jabatan yang cocok dengan filter.'
                                    : 'Belum ada jabatan terdaftar.'}
                            </td>
                        </tr>
                    ) : (
                        positions.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50">
                                <td className="px-4 py-2.5 font-mono text-xs text-slate-700">{p.code}</td>
                                <td className="px-4 py-2.5 font-medium text-slate-900">{p.name}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">{p.department?.name ?? '—'}</td>
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-700">{p.level}</td>
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-600">
                                    {formatRupiah(p.min_salary)} – {formatRupiah(p.max_salary)}
                                </td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge tone={p.is_active ? 'success' : 'neutral'}>
                                        {p.is_active ? 'Active' : 'Inactive'}
                                    </StatusBadge>
                                </td>
                                {canManage && (
                                    <td className="px-4 py-2.5 text-right">
                                        <div className="inline-flex gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => onEdit(p)}
                                                className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(p)}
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
