export interface APIClientRow {
    id: number;
    name: string;
    client_id: string;
    scopes: string[];
    is_active: boolean;
    last_used_at: string | null;
    created_at: string;
}

export interface CreatedSecret {
    name: string;
    client_id: string;
    secret: string;
}

export interface ApiClientConfirmAction {
    type: 'rotate' | 'delete';
    client: APIClientRow;
}

export const AVAILABLE_SCOPES = ['attendance:ingest', 'directory:read', 'employees:read'];
