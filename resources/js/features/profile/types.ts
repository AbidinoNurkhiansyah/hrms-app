export interface ProfileFamilyRow {
    id: number;
    name: string;
    relationship: string;
    gender: string | null;
    date_of_birth: string | null;
    national_id: string | null;
    is_dependent: boolean;
}

export interface ProfileEmployee {
    id: number;
    employee_number: string;
    first_name: string;
    last_name: string | null;
    email: string;
    phone: string | null;
    mobile: string | null;
    place_of_birth: string | null;
    date_of_birth: string | null;
    gender: string | null;
    religion: string | null;
    blood_type: string | null;
    marital_status: string | null;
    ptkp_status: string | null;
    national_id: string | null;
    tax_id: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string;
    join_date: string | null;
    contract_start_date: string | null;
    contract_end_date: string | null;
    permanent_date: string | null;
    employment_status: string;
    bank_name: string | null;
    bank_account_number: string | null;
    bank_account_name: string | null;
    emergency_contact_name: string | null;
    emergency_contact_relationship: string | null;
    emergency_contact_phone: string | null;
    department?: { id: number; name: string } | null;
    position?: { id: number; name: string } | null;
    employment_type?: { id: number; name: string } | null;
    manager?: { id: number; first_name: string; last_name: string | null } | null;
    families?: ProfileFamilyRow[];
}

export interface ProfileChangeRequestRow {
    id: number;
    request_number: string;
    status: string;
    reason: string | null;
    rejection_reason: string | null;
    field_changes: Record<string, string | number | boolean | null>;
    created_at: string;
}

export type EditableProfileField =
    | 'mobile'
    | 'phone'
    | 'address'
    | 'city'
    | 'state'
    | 'postal_code'
    | 'bank_name'
    | 'bank_account_number'
    | 'bank_account_name'
    | 'emergency_contact_name'
    | 'emergency_contact_relationship'
    | 'emergency_contact_phone';
