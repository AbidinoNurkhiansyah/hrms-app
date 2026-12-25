export interface AuthUser {
    id: number;
    name: string;
    email: string;
    roles: string[];
    permissions: string[];
    must_change_password: boolean;
}

export interface SharedProps {
    [key: string]: unknown;
    name: string;
    status?: string | null;
    unread_notifications_count?: number;
    auth: {
        user: AuthUser | null;
    };
}
