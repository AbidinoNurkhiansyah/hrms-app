import { type ReactNode, useEffect } from 'react';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning' | 'primary';
    loading?: boolean;
    error?: string | null;
    onConfirm: () => void;
    onCancel: () => void;
}

const CONFIRM_STYLES: Record<NonNullable<ConfirmDialogProps['variant']>, string> = {
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    warning: 'bg-amber-600 text-white hover:bg-amber-700',
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
};

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = 'Konfirmasi',
    cancelLabel = 'Batal',
    variant = 'danger',
    loading = false,
    error = null,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    useEffect(() => {
        if (!open || loading) return;
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                onCancel();
            }
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, loading, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
            onClick={() => {
                if (!loading) onCancel();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xs rounded-md border border-slate-200 bg-white p-5"
            >
                <h2 id="confirm-dialog-title" className="text-base font-semibold text-slate-900">
                    {title}
                </h2>
                <div className="mt-1.5 text-xs text-slate-600">{description}</div>
                {error && (
                    <div
                        role="alert"
                        className="mt-3 rounded border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs text-rose-700"
                    >
                        {error}
                    </div>
                )}
                <div className="mt-5 flex justify-end gap-2">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onCancel}
                        className="h-8 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={onConfirm}
                        className={`h-8 cursor-pointer rounded px-3.5 text-xs font-medium transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-60 ${CONFIRM_STYLES[variant]}`}
                    >
                        {loading ? 'Memproses...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
