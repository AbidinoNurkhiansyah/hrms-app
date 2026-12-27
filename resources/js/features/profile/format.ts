import type { ComponentProps } from 'react';
import type StatusBadge from '../../components/StatusBadge';
import type { EditableProfileField, ProfileEmployee } from './types';

type BadgeTone = ComponentProps<typeof StatusBadge>['tone'];

interface StatusMeta {
    label: string;
    tone: BadgeTone;
}

export const EMPLOYMENT_STATUS: Record<string, StatusMeta> = {
    active: { label: 'Aktif', tone: 'success' },
    probation: { label: 'Masa Percobaan', tone: 'warning' },
    contract: { label: 'Kontrak', tone: 'warning' },
    resigned: { label: 'Resign', tone: 'neutral' },
    terminated: { label: 'Diberhentikan', tone: 'danger' },
    retired: { label: 'Pensiun', tone: 'neutral' },
};

export const CHANGE_REQUEST_STATUS: Record<string, StatusMeta> = {
    pending_approval: { label: 'Menunggu Persetujuan', tone: 'warning' },
    approved: { label: 'Disetujui', tone: 'success' },
    rejected: { label: 'Ditolak', tone: 'danger' },
    cancelled: { label: 'Dibatalkan', tone: 'neutral' },
};

export const GENDER_LABEL: Record<string, string> = {
    male: 'Laki-laki',
    female: 'Perempuan',
    L: 'Laki-laki',
    P: 'Perempuan',
};

export const MARITAL_LABEL: Record<string, string> = {
    single: 'Belum Menikah',
    married: 'Menikah',
    divorced: 'Cerai',
    widowed: 'Cerai Mati',
};

export type ChangeRequestSectionId = 'contact' | 'bank' | 'emergency';

export interface EditableFieldSpec {
    key: EditableProfileField;
    label: string;
    colSpan: 'sm:col-span-2' | 'sm:col-span-3' | 'sm:col-span-6';
    multiline?: boolean;
}

export interface ChangeRequestSection {
    id: ChangeRequestSectionId;
    label: string;
    fields: EditableFieldSpec[];
}

export const CHANGE_REQUEST_SECTIONS: ChangeRequestSection[] = [
    {
        id: 'contact',
        label: 'Kontak & Alamat',
        fields: [
            { key: 'mobile', label: 'No. HP', colSpan: 'sm:col-span-3' },
            { key: 'phone', label: 'Telepon Rumah', colSpan: 'sm:col-span-3' },
            { key: 'address', label: 'Alamat', colSpan: 'sm:col-span-6', multiline: true },
            { key: 'city', label: 'Kota', colSpan: 'sm:col-span-2' },
            { key: 'state', label: 'Provinsi', colSpan: 'sm:col-span-2' },
            { key: 'postal_code', label: 'Kode Pos', colSpan: 'sm:col-span-2' },
        ],
    },
    {
        id: 'bank',
        label: 'Rekening Bank',
        fields: [
            { key: 'bank_name', label: 'Nama Bank', colSpan: 'sm:col-span-2' },
            { key: 'bank_account_number', label: 'No. Rekening', colSpan: 'sm:col-span-2' },
            { key: 'bank_account_name', label: 'Pemilik Rekening', colSpan: 'sm:col-span-2' },
        ],
    },
    {
        id: 'emergency',
        label: 'Kontak Darurat',
        fields: [
            { key: 'emergency_contact_name', label: 'Nama Kontak Darurat', colSpan: 'sm:col-span-2' },
            { key: 'emergency_contact_relationship', label: 'Hubungan Darurat', colSpan: 'sm:col-span-2' },
            { key: 'emergency_contact_phone', label: 'Telp. Darurat', colSpan: 'sm:col-span-2' },
        ],
    },
];

export const EDITABLE_FIELD_KEYS: EditableProfileField[] = CHANGE_REQUEST_SECTIONS.flatMap((section) =>
    section.fields.map((field) => field.key),
);

export const EDITABLE_FIELD_LABELS: Record<EditableProfileField, string> = Object.fromEntries(
    CHANGE_REQUEST_SECTIONS.flatMap((section) => section.fields.map((field) => [field.key, field.label])),
) as Record<EditableProfileField, string>;

export function extractEditableValues(employee: ProfileEmployee): Record<EditableProfileField, string> {
    return Object.fromEntries(EDITABLE_FIELD_KEYS.map((key) => [key, employee[key] ?? ''])) as Record<
        EditableProfileField,
        string
    >;
}

export function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatFullName(first: string, last: string | null | undefined): string {
    return last ? `${first} ${last}` : first;
}

export function getInitials(first: string, last: string | null | undefined): string {
    const a = first.trim().charAt(0).toUpperCase();
    const b = (last?.trim().charAt(0) ?? first.trim().charAt(1) ?? '').toUpperCase();
    return `${a}${b}` || 'U';
}

export function formatBirthInfo(place: string | null, date: string | null): string | null {
    const parts = [place, date ? formatDate(date) : null].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : null;
}
