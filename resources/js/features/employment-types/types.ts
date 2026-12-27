export interface EmploymentTypeRow {
    id: number;
    code: string;
    name: string;
    description: string | null;
    is_permanent: boolean;
    include_in_payroll: boolean;
    contract_duration_months: number | null;
    is_active: boolean;
}
