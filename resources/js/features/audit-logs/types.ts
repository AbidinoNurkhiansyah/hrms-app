export interface ActivityLogRow {
    id: number;
    event: string;
    subject_type: string;
    subject_id: number | null;
    old_values: Record<string, unknown> | null;
    new_values: Record<string, unknown> | null;
    ip_address: string | null;
    created_at: string;
    actor?: { id: number; name: string; email: string } | null;
}

export interface AuditLogFilters {
    event: string;
    subject_type: string;
    from: string;
    to: string;
    per_page?: number;
}
