import StatusBadge from '../../../components/StatusBadge';
import type { APIClientRow } from '../types';

interface ApiClientsTableProps {
    clients: APIClientRow[];
    onEdit: (client: APIClientRow) => void;
    onRotate: (client: APIClientRow) => void;
    onDelete: (client: APIClientRow) => void;
}

export default function ApiClientsTable({ clients, onEdit, onRotate, onDelete }: ApiClientsTableProps) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="w-12 px-4 py-2.5 text-center">No</th>
                        <th className="px-4 py-2.5">Nama</th>
                        <th className="px-4 py-2.5">Client ID</th>
                        <th className="px-4 py-2.5">Scopes</th>
                        <th className="px-4 py-2.5">Status</th>
                        <th className="px-4 py-2.5">Last Used</th>
                        <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {clients.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                Belum ada API client terdaftar.
                            </td>
                        </tr>
                    ) : (
                        clients.map((c, idx) => (
                            <tr key={c.id} className="transition-colors duration-100 hover:bg-slate-50">
                                <td className="px-4 py-2.5 text-center font-mono text-xs tabular-nums text-slate-400">
                                    {idx + 1}
                                </td>
                                <td className="px-4 py-2.5 font-medium text-slate-900">{c.name}</td>
                                <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{c.client_id}</td>
                                <td className="px-4 py-2.5">
                                    <div className="flex flex-wrap gap-1">
                                        {(c.scopes ?? []).map((s) => (
                                            <span
                                                key={s}
                                                className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700"
                                            >
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-4 py-2.5">
                                    <StatusBadge tone={c.is_active ? 'success' : 'neutral'}>
                                        {c.is_active ? 'Active' : 'Inactive'}
                                    </StatusBadge>
                                </td>
                                <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                                    {c.last_used_at ? new Date(c.last_used_at).toLocaleString('id-ID') : '—'}
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onEdit(c)}
                                            className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onRotate(c)}
                                            className="cursor-pointer rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
                                        >
                                            Rotate
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(c)}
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
