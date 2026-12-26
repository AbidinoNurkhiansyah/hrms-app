import { useState } from 'react';
import type { CreatedSecret } from '../types';

interface SecretModalProps {
    secret: CreatedSecret;
    onClose: () => void;
}

export default function SecretModal({ secret, onClose }: SecretModalProps) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        try {
            await navigator.clipboard.writeText(secret.secret);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard API unavailable (e.g. non-HTTPS); the secret stays selectable on screen.
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="secret-modal-title"
                className="w-full max-w-md rounded-md border border-slate-200 bg-white p-5"
            >
                <h2 id="secret-modal-title" className="text-base font-semibold text-slate-900">
                    Secret Baru — {secret.name}
                </h2>
                <div className="mt-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    Salin secret ini sekarang. Demi keamanan, secret tidak akan ditampilkan lagi setelah jendela ini
                    ditutup.
                </div>

                <div className="mt-4 space-y-2.5">
                    <div>
                        <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                            Client ID
                        </p>
                        <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900">
                            {secret.client_id}
                        </div>
                    </div>

                    <div>
                        <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">Secret</p>
                        <div className="break-all rounded border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900">
                            {secret.secret}
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2">
                    <button
                        type="button"
                        onClick={copy}
                        className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                    >
                        {copied ? 'Tersalin ✓' : 'Salin Secret'}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                    >
                        Saya Sudah Menyalin, Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}
