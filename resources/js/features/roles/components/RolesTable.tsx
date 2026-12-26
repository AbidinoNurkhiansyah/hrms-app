import { Link } from '@inertiajs/react';
import type { Role } from '../types';

interface RolesTableProps {
    roles: Role[];
    onDelete: (role: Role) => void;
}

export default function RolesTable({ roles, onDelete }: RolesTableProps) {
    return (
        <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        <th className="w-12 px-4 py-2.5 text-center">No</th>
                        <th className="px-4 py-2.5">Nama Role</th>
                        <th className="px-4 py-2.5">Deskripsi</th>
                        <th className="px-4 py-2.5">Permissions</th>
                        <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                    {roles.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-400">
                                Belum ada role terdaftar.
                            </td>
                        </tr>
                    ) : (
                        roles.map((role, idx) => (
                            <tr key={role.id} className="transition-colors duration-100 hover:bg-slate-50">
                                <td className="px-4 py-2.5 text-center font-mono text-xs tabular-nums text-slate-400">
                                    {idx + 1}
                                </td>
                                <td className="px-4 py-2.5 font-semibold text-slate-900">{role.name}</td>
                                <td className="px-4 py-2.5 text-xs text-slate-600">{role.description || '—'}</td>
                                <td className="px-4 py-2.5">
                                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-700">
                                        {role.permissions?.length ?? 0} perms
                                    </span>
                                </td>
                                <td className="px-4 py-2.5 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                        <Link
                                            href={`/roles/${role.id}/edit`}
                                            className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                                        >
                                            Edit & Permissions
                                        </Link>
                                        {role.name !== 'admin' && (
                                            <button
                                                type="button"
                                                onClick={() => onDelete(role)}
                                                className="cursor-pointer rounded border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors duration-100 hover:bg-rose-50"
                                            >
                                                Hapus
                                            </button>
                                        )}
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
