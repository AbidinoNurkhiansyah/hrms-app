import type { ReactNode } from 'react';
import StatusBadge from '../../../components/StatusBadge';
import { CHANGE_REQUEST_STATUS, EDITABLE_FIELD_LABELS, formatDate } from '../format';
import type { EditableProfileField, ProfileChangeRequestRow } from '../types';

export function ProfileChangeRequestList({
    requests,
    action,
}: {
    requests: ProfileChangeRequestRow[];
    action?: ReactNode;
}) {
    return (
        <section className="rounded-md border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900">Riwayat Pengajuan Perubahan</h3>
                {action}
            </div>
            {requests.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada pengajuan perubahan data.</p>
            ) : (
                <div className="divide-y divide-slate-100 text-xs">
                    {requests.map((req) => {
                        const status = CHANGE_REQUEST_STATUS[req.status];
                        const entries = Object.entries(req.field_changes ?? {});

                        return (
                            <article key={req.id} className="space-y-2 py-3">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="font-mono font-medium text-slate-900">{req.request_number}</p>
                                        <p className="text-[11px] text-slate-400">{formatDate(req.created_at)}</p>
                                    </div>
                                    <StatusBadge tone={status?.tone ?? 'neutral'}>
                                        {status?.label ?? req.status}
                                    </StatusBadge>
                                </div>

                                {entries.length > 0 && (
                                    <div className="rounded bg-slate-50 px-2.5 py-2 text-[11px] text-slate-600">
                                        {entries.map(([key, value]) => (
                                            <div key={key} className="flex justify-between gap-2 py-0.5">
                                                <span className="font-medium text-slate-500">
                                                    {EDITABLE_FIELD_LABELS[key as EditableProfileField] ?? key}:
                                                </span>
                                                <span className="text-right text-slate-800">
                                                    {String(value ?? '—')}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {req.reason && <p className="text-slate-600">Alasan: {req.reason}</p>}
                                {req.rejection_reason && (
                                    <p className="text-rose-600">Alasan Penolakan: {req.rejection_reason}</p>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
