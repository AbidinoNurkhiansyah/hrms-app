export function formatRupiah(value: number | null): string {
    return value != null ? `Rp ${value.toLocaleString('id-ID')}` : '—';
}

export function formatRupiahInput(value: number | null): string {
    if (value === null || Number.isNaN(value)) return '';
    return value.toLocaleString('id-ID');
}

export function parseRupiahInput(raw: string): number | null {
    const digits = raw.replace(/\D/g, '');
    return digits ? Number(digits) : null;
}
