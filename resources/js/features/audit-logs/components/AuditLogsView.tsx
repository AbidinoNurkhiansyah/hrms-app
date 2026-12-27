import { router } from '@inertiajs/react';
import { useState } from 'react';
import Modal from '../../../components/Modal';
import type { Paginated } from '../../../components/Pagination';
import type { ActivityLogRow, AuditLogFilters } from '../types';

const INPUT =
    'h-9 rounded border border-slate-200 bg-white px-3 text-xs focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

export function AuditLogsFilterBar({
    filters,
    events,
    subjectTypes,
}: {
    filters: AuditLogFilters;
    events: string[];
    subjectTypes: string[];
}) {
    const [event, setEvent] = useState(filters.event ?? '');
    const [subjectType, setSubjectType] = useState(filters.subject_type ?? '');
    const [from, setFrom] = useState(filters.from ?? '');
    const [to, setTo] = useState(filters.to ?? '');
    const perPage = filters.per_page ?? 20;

    function visit(next: AuditLogFilters) {
        const params: Record<string, string> = {};
        if (next.event) params.event = next.event;
        if (next.subject_type) params.subject_type = next.subject_type;
        if (next.from) params.from = next.from;
        if (next.to) params.to = next.to;
        if (next.per_page && next.per_page !== 20) params.per_page = String(next.per_page);
        router.get('/audit-logs', params, { preserveState: true, preserveScroll: true, replace: true });
    }

    const hasActive = Boolean(event || subjectType || from || to);

    function reset() {
        setEvent('');
        setSubjectType('');
        setFrom('');
        setTo('');
        const params: Record<string, string> = perPage !== 20 ? { per_page: String(perPage) } : {};
        router.get('/audit-logs', params, { preserveState: true, preserveScroll: true, replace: true });
    }

    return (
        <div className="mb-4 flex flex-wrap items-center gap-2">
            <select
                value={event}
                onChange={(e) => {
                    setEvent(e.target.value);
                    visit({ event: e.target.value, subject_type: subjectType, from, to, per_page: perPage });
                }}
                aria-label="Filter event"
                className={`${INPUT} w-44`}
            >
                <option value="">Semua Event</option>
                {events.map((ev) => (
                    <option key={ev} value={ev}>
                        {ev}
                    </option>
                ))}
            </select>
            <select
                value={subjectType}
                onChange={(e) => {
                    setSubjectType(e.target.value);
                    visit({ event, subject_type: e.target.value, from, to, per_page: perPage });
                }}
                aria-label="Filter subject"
                className={`${INPUT} w-48`}
            >
                <option value="">Semua Subject</option>
                {subjectTypes.map((st) => (
                    <option key={st} value={st}>
                        {st}
                    </option>
                ))}
            </select>
            <input
                type="date"
                value={from}
                onChange={(e) => {
                    setFrom(e.target.value);
                    visit({ event, subject_type: subjectType, from: e.target.value, to, per_page: perPage });
                }}
                aria-label="Dari tanggal"
                className={INPUT}
            />
            <input
                type="date"
                value={to}
                onChange={(e) => {
                    setTo(e.target.value);
                    visit({ event, subject_type: subjectType, from, to: e.target.value, per_page: perPage });
                }}
                aria-label="Sampai tanggal"
                className={INPUT}
            />
            {hasActive && (
                <button
                    type="button"
                    onClick={reset}
                    className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                    Reset
                </button>
            )}
        </div>
    );
}

export function AuditLogsTable({ logs }: { logs: Paginated<ActivityLogRow> }) {
    const [selected, setSelected] = useState<ActivityLogRow | null>(null);

    return (
        <>
            <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            <th className="px-4 py-2.5">Waktu</th>
                            <th className="px-4 py-2.5">Actor</th>
                            <th className="px-4 py-2.5">Event</th>
                            <th className="px-4 py-2.5">Subject</th>
                            <th className="px-4 py-2.5">ID</th>
                            <th className="px-4 py-2.5">IP</th>
                            <th className="px-4 py-2.5 text-right">Detail</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[13px]">
                        {logs.data.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                    Belum ada log aktivitas.
                                </td>
                            </tr>
                        ) : (
                            logs.data.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                                        {new Date(log.created_at).toLocaleString('id-ID')}
                                    </td>
                                    <td className="px-4 py-2.5 text-xs text-slate-700">
                                        {log.actor ? log.actor.name : 'Sistem'}
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-900">{log.event}</td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-600">{log.subject_type}</td>
                                    <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-slate-500">
                                        {log.subject_id ?? '—'}
                                    </td>
                                    <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                                        {log.ip_address || '—'}
                                    </td>
                                    <td className="px-4 py-2.5 text-right">
                                        <button
                                            type="button"
                                            onClick={() => setSelected(log)}
                                            className="cursor-pointer rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                        >
                                            Diff
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {selected && (
                <Modal title={`Detail Audit #${selected.id}`} onClose={() => setSelected(null)}>
                    <div className="space-y-3 text-xs">
                        <div>
                            <p className="mb-1 font-medium text-slate-600">Old Values</p>
                            <pre className="max-h-40 overflow-auto rounded border border-slate-200 bg-slate-50 p-2 font-mono text-[11px]">
                                {JSON.stringify(selected.old_values, null, 2) || 'null'}
                            </pre>
                        </div>
                        <div>
                            <p className="mb-1 font-medium text-slate-600">New Values</p>
                            <pre className="max-h-40 overflow-auto rounded border border-slate-200 bg-slate-50 p-2 font-mono text-[11px]">
                                {JSON.stringify(selected.new_values, null, 2) || 'null'}
                            </pre>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
}
