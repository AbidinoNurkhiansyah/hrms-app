export interface PositionDepartmentRef {
    id: number;
    name: string;
}

export interface PositionRow {
    id: number;
    code: string;
    name: string;
    description: string | null;
    level: number;
    min_salary: number | null;
    max_salary: number | null;
    department_id: number | null;
    is_active: boolean;
    department?: PositionDepartmentRef | null;
}

export interface PositionFilters {
    search: string;
    department_id: string;
    level: string;
    status: string;
}
