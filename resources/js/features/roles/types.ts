export interface PermissionRef {
    id: number;
    name: string;
}

export interface Permission extends PermissionRef {
    group: string;
    description?: string | null;
}

export interface Role {
    id: number;
    name: string;
    description?: string | null;
    permissions?: PermissionRef[];
}
