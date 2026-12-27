export interface EmployeeRef {
    id: number;
    name: string;
}

export interface EmployeeManagerRef {
    id: number;
    first_name: string;
    last_name: string | null;
}

export interface EmployeeRow {
    id: number;
    employee_number: string;
    first_name: string;
    last_name: string | null;
    email: string;
    employment_status: string;
    contract_end_date: string | null;
    is_active: boolean;
    department?: EmployeeRef | null;
    position?: EmployeeRef | null;
    employment_type?: EmployeeRef | null;
}

export interface EmployeeFilters {
    search: string;
    department_id: string;
    position_id: string;
    status: string;
    tab: string;
}

export interface EmployeeRecord {
    id: number;
    employee_number: string;
    user_id: number | null;
    first_name: string;
    last_name: string | null;
    email: string;
    phone: string | null;
    mobile: string | null;
    national_id: string | null;
    tax_id: string | null;
    ptkp_status: string | null;
    address: string | null;
    department_id: number | null;
    position_id: number | null;
    employment_type_id: number | null;
    manager_id: number | null;
    join_date: string | null;
    contract_end_date: string | null;
    employment_status: string;
    basic_salary: number;
    bank_name: string | null;
    bank_account_number: string | null;
    bank_account_name: string | null;
    emergency_contact_name: string | null;
    emergency_contact_relationship: string | null;
    emergency_contact_phone: string | null;
    is_active: boolean;
}

export interface EmployeeFamilyItem {
    id: number;
    name: string;
    relationship: string;
    gender: string | null;
    date_of_birth: string | null;
    national_id: string | null;
    is_dependent: boolean;
}

export interface EmployeeDocumentItem {
    id: number;
    document_type: string;
    document_number: string | null;
    expires_at: string | null;
}

export interface EmployeeDetail extends EmployeeRecord {
    permanent_date: string | null;
    resignation_date: string | null;
    department?: EmployeeRef | null;
    position?: EmployeeRef | null;
    employment_type?: EmployeeRef | null;
    manager?: EmployeeManagerRef | null;
    families?: EmployeeFamilyItem[];
    documents?: EmployeeDocumentItem[];
}

export interface EmployeeFormData {
    employee_number: string;
    user_id: number | null;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    mobile: string;
    national_id: string;
    tax_id: string;
    ptkp_status: string;
    address: string;
    department_id: number | null;
    position_id: number | null;
    employment_type_id: number | null;
    manager_id: number | null;
    join_date: string;
    contract_end_date: string;
    employment_status: string;
    basic_salary: number;
    bank_name: string;
    bank_account_number: string;
    bank_account_name: string;
    emergency_contact_name: string;
    emergency_contact_relationship: string;
    emergency_contact_phone: string;
    is_active: boolean;
}
