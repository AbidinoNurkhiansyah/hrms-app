import { router } from '@inertiajs/react';
import { type FormEvent, useMemo, useState } from 'react';
import {
    CHANGE_REQUEST_SECTIONS,
    type ChangeRequestSectionId,
    EDITABLE_FIELD_KEYS,
    EDITABLE_FIELD_LABELS,
    extractEditableValues,
} from '../format';
import type { EditableProfileField, ProfileEmployee } from '../types';

const CONTROL_BASE =
    'w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';
const INPUT_CLASS = `h-9 ${CONTROL_BASE}`;
const TEXTAREA_CLASS = `py-2 ${CONTROL_BASE}`;

export function ProfileChangeRequestForm({ employee, onClose }: { employee: ProfileEmployee; onClose?: () => void }) {
    const baseline = useMemo(() => extractEditableValues(employee), [employee]);
    const [sectionId, setSectionId] = useState<ChangeRequestSectionId>('contact');
    const [values, setValues] = useState<Record<EditableProfileField, string>>(baseline);
    const [reason, setReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const activeSection = CHANGE_REQUEST_SECTIONS.find((s) => s.id === sectionId) ?? CHANGE_REQUEST_SECTIONS[0];

    const changedEntries = useMemo(
        () =>
            EDITABLE_FIELD_KEYS.flatMap((key) => {
                const from = baseline[key].trim();
                const to = values[key].trim();
                return to !== from ? [{ key, label: EDITABLE_FIELD_LABELS[key], from, to }] : [];
            }),
        [baseline, values],
    );

    const changedKeys = useMemo(() => new Set(changedEntries.map((item) => item.key)), [changedEntries]);

    function updateField(key: EditableProfileField, next: string) {
        setValues((prev) => ({ ...prev, [key]: next }));
        if (error) setError(null);
    }

    function resetChanges() {
        setValues(baseline);
        setReason('');
        setError(null);
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (changedEntries.length === 0) return;

        const fieldChanges = Object.fromEntries(changedEntries.map((item) => [item.key, item.to]));

        setProcessing(true);
        setError(null);
        router.post(
            '/profile/change-requests',
            { field_changes: fieldChanges, reason: reason.trim() || null },
            {
                preserveScroll: true,
                onSuccess: () => {
                    resetChanges();
                    onClose?.();
                },
                onError: (errors) => {
                    setError(
                        errors.field_changes ??
                            errors.reason ??
                            errors.employee ??
                            Object.values(errors)[0] ??
                            'Gagal mengirim pengajuan.',
                    );
                },
                onFinish: () => setProcessing(false),
            },
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-slate-500">
                Pilih kategori data yang ingin diperbarui. Perubahan akan ditinjau oleh tim HR sebelum diterapkan.
            </p>

            <div className="flex flex-wrap gap-1.5">
                {CHANGE_REQUEST_SECTIONS.map((section) => {
                    const count = section.fields.filter((f) => changedKeys.has(f.key)).length;
                    const active = section.id === sectionId;
                    return (
                        <button
                            key={section.id}
                            type="button"
                            onClick={() => setSectionId(section.id)}
                            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded px-3 text-xs font-medium transition-colors ${
                                active
                                    ? 'bg-blue-600 text-white'
                                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            <span>{section.label}</span>
                            {count > 0 && (
                                <span
                                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                                        active ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-700'
                                    }`}
                                >
                                    {count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {error && (
                <div role="alert" className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
                {activeSection.fields.map((field) => {
                    const inputId = `profile-change-${field.key}`;
                    return (
                        <div key={field.key} className={field.colSpan}>
                            <label htmlFor={inputId} className="mb-1 block text-xs font-medium text-slate-700">
                                {field.label}
                            </label>
                            {field.multiline ? (
                                <textarea
                                    id={inputId}
                                    rows={2}
                                    value={values[field.key]}
                                    onChange={(e) => updateField(field.key, e.target.value)}
                                    className={TEXTAREA_CLASS}
                                />
                            ) : (
                                <input
                                    id={inputId}
                                    type="text"
                                    value={values[field.key]}
                                    onChange={(e) => updateField(field.key, e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            )}
                        </div>
                    );
                })}
            </div>

            {changedEntries.length > 0 && (
                <div className="rounded border border-blue-200 bg-blue-50/70 p-3 text-xs">
                    <p className="mb-1.5 font-medium text-blue-900">
                        Ringkasan Perubahan ({changedEntries.length} field):
                    </p>
                    <div className="space-y-1">
                        {changedEntries.map((item) => (
                            <div key={item.key} className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                <span className="font-medium text-slate-700">{item.label}:</span>
                                <span className="text-slate-400 line-through">{item.from || '—'}</span>
                                <span className="text-slate-400">→</span>
                                <span className="font-medium text-blue-800">{item.to || '—'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="border-t border-slate-100 pt-3">
                <label htmlFor="profile-change-reason" className="mb-1 block text-xs font-medium text-slate-700">
                    Alasan Perubahan
                </label>
                <input
                    id="profile-change-reason"
                    type="text"
                    placeholder="Contoh: Ganti nomor HP aktif / pindah alamat domisili"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className={INPUT_CLASS}
                />
            </div>

            <div className="flex items-center justify-end gap-2">
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                    >
                        Batal
                    </button>
                )}
                {changedEntries.length > 0 && (
                    <button
                        type="button"
                        onClick={resetChanges}
                        disabled={processing}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                    >
                        Reset
                    </button>
                )}
                <button
                    type="submit"
                    disabled={processing || changedEntries.length === 0}
                    className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {processing ? 'Mengirim...' : 'Kirim Pengajuan'}
                </button>
            </div>
        </form>
    );
}
