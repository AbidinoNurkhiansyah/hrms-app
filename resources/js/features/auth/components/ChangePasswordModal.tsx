import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { SharedProps } from '../types/auth';
import ConfirmDialog from './ConfirmDialog';
import PasswordInput from './PasswordInput';

function getXSRFToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

interface ChangePasswordModalProps {
    open: boolean;
    required?: boolean;
    onClose?: () => void;
}

export default function ChangePasswordModal({ open, required = false, onClose }: ChangePasswordModalProps) {
    const page = usePage<SharedProps>();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [checkingCurrent, setCheckingCurrent] = useState(false);
    const [currentVerified, setCurrentVerified] = useState<boolean | null>(null);
    const lastCheckedRef = useRef('');

    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const pageErrors = (page.props.errors ?? {}) as Record<string, string | undefined>;
    const currentPasswordError = form.errors.current_password ?? pageErrors.current_password;
    const passwordError = form.errors.password ?? pageErrors.password;
    const confirmationError = form.errors.password_confirmation ?? pageErrors.password_confirmation;

    useEffect(() => {
        if (!open || required || form.processing || confirmOpen || !onClose) return;
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                onClose?.();
            }
        }
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, required, form.processing, confirmOpen, onClose]);

    if (!open) return null;

    async function verifyCurrentPassword() {
        const value = form.data.current_password;
        if (!value) {
            setCurrentVerified(null);
            lastCheckedRef.current = '';
            return;
        }
        if (value === lastCheckedRef.current) return;

        lastCheckedRef.current = value;
        setCheckingCurrent(true);
        try {
            const res = await fetch('/password/verify', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': getXSRFToken(),
                },
                body: JSON.stringify({ current_password: value }),
            });
            if (!res.ok) return;
            const data = (await res.json()) as { valid?: boolean };
            if (data.valid) {
                setCurrentVerified(true);
                form.clearErrors('current_password');
            } else {
                setCurrentVerified(false);
                form.setError('current_password', 'Password saat ini tidak sesuai.');
            }
        } catch {
            // Network errors will be surfaced on form submit...
        } finally {
            setCheckingCurrent(false);
        }
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (currentVerified === false) {
            form.setError('current_password', 'Password saat ini tidak sesuai.');
            return;
        }

        form.clearErrors();

        if (form.data.password !== form.data.password_confirmation) {
            form.setError('password_confirmation', 'Konfirmasi password tidak cocok dengan password baru.');
            return;
        }

        setConfirmOpen(true);
    }

    function confirmSave() {
        form.post('/password/change', {
            replace: required,
            onSuccess: () => {
                setConfirmOpen(false);
                form.reset();
                onClose?.();
            },
            onError: () => {
                setConfirmOpen(false);
            },
        });
    }

    function handleLogout() {
        router.post('/logout');
    }

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
                onClick={() => {
                    if (!required && !form.processing && !confirmOpen) {
                        onClose?.();
                    }
                }}
            >
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="change-password-title"
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md rounded-md border border-slate-200 bg-white p-6"
                >
                    <div className="flex items-start justify-between gap-2">
                        <div>
                            <h2 id="change-password-title" className="text-base font-semibold text-slate-900">
                                Perbarui Password
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Gunakan minimal 8 karakter. Mengganti password akan mengeluarkan sesi pada perangkat
                                lain.
                            </p>
                        </div>
                        {!required && onClose && (
                            <button
                                type="button"
                                disabled={form.processing}
                                onClick={onClose}
                                className="cursor-pointer text-xs text-slate-500 hover:text-slate-900 disabled:opacity-60"
                            >
                                Tutup
                            </button>
                        )}
                    </div>

                    {required && (
                        <div className="mt-4 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                            Anda wajib mengganti password terlebih dahulu sebelum mengakses sistem.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                        <div>
                            <label
                                htmlFor="cp_current_password"
                                className="mb-1 block text-xs font-medium text-slate-700"
                            >
                                Password Saat Ini
                            </label>
                            <PasswordInput
                                id="cp_current_password"
                                name="current_password"
                                autoComplete="current-password"
                                required
                                value={form.data.current_password}
                                onChange={(e) => {
                                    form.setData('current_password', e.target.value);
                                    setCurrentVerified(null);
                                    lastCheckedRef.current = '';
                                    if (form.errors.current_password) {
                                        form.clearErrors('current_password');
                                    }
                                }}
                                onBlur={() => {
                                    void verifyCurrentPassword();
                                }}
                                className={
                                    currentPasswordError
                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                                        : currentVerified
                                          ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500'
                                          : ''
                                }
                            />
                            {checkingCurrent && <p className="mt-1 text-xs text-slate-400">Memeriksa password...</p>}
                            {!checkingCurrent && currentPasswordError && (
                                <p className="mt-1 text-xs text-rose-600">{currentPasswordError}</p>
                            )}
                            {!checkingCurrent && !currentPasswordError && currentVerified && (
                                <p className="mt-1 text-xs text-emerald-600">Password saat ini sesuai.</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="cp_password" className="mb-1 block text-xs font-medium text-slate-700">
                                Password Baru
                            </label>
                            <PasswordInput
                                id="cp_password"
                                name="password"
                                autoComplete="new-password"
                                required
                                minLength={8}
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                className={
                                    passwordError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500' : ''
                                }
                            />
                            {passwordError && <p className="mt-1 text-xs text-rose-600">{passwordError}</p>}
                        </div>

                        <div>
                            <label
                                htmlFor="cp_password_confirmation"
                                className="mb-1 block text-xs font-medium text-slate-700"
                            >
                                Konfirmasi Password Baru
                            </label>
                            <PasswordInput
                                id="cp_password_confirmation"
                                name="password_confirmation"
                                autoComplete="new-password"
                                required
                                minLength={8}
                                value={form.data.password_confirmation}
                                onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                className={
                                    confirmationError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500' : ''
                                }
                            />
                            {confirmationError && <p className="mt-1 text-xs text-rose-600">{confirmationError}</p>}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2">
                            {required ? (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                                >
                                    Logout
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={form.processing}
                                    onClick={onClose}
                                    className="h-9 cursor-pointer rounded border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100 disabled:opacity-60"
                                >
                                    Batal
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="h-9 cursor-pointer rounded bg-blue-600 px-4 text-sm font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Menyimpan...' : 'Simpan Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <ConfirmDialog
                open={confirmOpen}
                title="Konfirmasi Ganti Password"
                description="Simpan password baru? Sesi pada perangkat lain akan otomatis dikeluarkan."
                confirmLabel="Ya, Simpan"
                variant="primary"
                loading={form.processing}
                onConfirm={confirmSave}
                onCancel={() => setConfirmOpen(false)}
            />
        </>
    );
}
