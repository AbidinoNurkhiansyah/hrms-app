import { usePage } from '@inertiajs/react';
import type { SharedProps } from '../types/auth';

export default function FlashMessages() {
    const { flash } = usePage<SharedProps>();
    const toast = typeof flash?.toast === 'string' ? flash.toast : null;
    const error = typeof flash?.error === 'string' ? flash.error : null;

    return (
        <>
            {toast && (
                <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {toast}
                </div>
            )}
            {error && (
                <div
                    role="alert"
                    className="mb-4 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
                >
                    {error}
                </div>
            )}
        </>
    );
}
