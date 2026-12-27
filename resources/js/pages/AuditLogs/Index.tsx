import { Head, router } from '@inertiajs/react';
import Pagination, { type Paginated } from '../../components/Pagination';
import {
    type ActivityLogRow,
    type AuditLogFilters,
    AuditLogsFilterBar,
    AuditLogsTable,
} from '../../features/audit-logs';
import AppLayout from '../../layouts/AppLayout';

export default function AuditLogsIndex({
    logs,
    filters,
    events,
    subjectTypes,
}: {
    logs: Paginated<ActivityLogRow>;
    filters: AuditLogFilters;
    events: string[];
    subjectTypes: string[];
}) {
    function handlePerPageChange(perPage: number) {
        const params: Record<string, string> = {};
        if (filters.event) params.event = filters.event;
        if (filters.subject_type) params.subject_type = filters.subject_type;
        if (filters.from) params.from = filters.from;
        if (filters.to) params.to = filters.to;
        if (perPage !== 20) params.per_page = String(perPage);
        router.get('/audit-logs', params, { preserveState: true, preserveScroll: true, replace: true });
    }

    return (
        <AppLayout title="Audit Logs">
            <Head title="Audit Logs" />
            <AuditLogsFilterBar filters={filters} events={events ?? []} subjectTypes={subjectTypes ?? []} />
            <AuditLogsTable logs={logs} />
            <Pagination paginator={logs} perPageOptions={[5, 10, 20, 50]} onPerPageChange={handlePerPageChange} />
        </AppLayout>
    );
}
