export interface DepartmentRow {
    id: number;
    code: string;
    name: string;
    type: string | null;
    description: string | null;
    parent_id: number | null;
    is_active: boolean;
    parent?: { id: number; name: string } | null;
}
