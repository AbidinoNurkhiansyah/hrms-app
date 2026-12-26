export interface RoleOption {
    id: number;
    name: string;
    description?: string | null;
}

export interface UserRow {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    must_change_password: boolean;
    is_locked: boolean;
    failed_login_attempts: number;
    locked_until: string | null;
    last_login_at: string | null;
    roles: { id: number; name: string }[];
}

export interface UserFilters {
    search: string;
    role: string;
    status: string;
}

export interface UserConfirmAction {
    type: 'delete' | 'unlock';
    user: UserRow;
}
