import ConfirmDialog from '../../../components/ConfirmDialog';
import PasswordInput from '../../../components/PasswordInput';
import { useChangePasswordForm } from '../hooks/useChangePasswordForm';

interface ChangePasswordModalProps {
    open: boolean;
    required?: boolean;
    onClose?: () => void;
}

const LABEL_CLASS = 'mb-1 block text-xs font-medium text-slate-700';
const VERIFIED_CLASS = 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500';

export default function ChangePasswordModal({ open, required = false, onClose }: ChangePasswordModalProps) {
    const {
        form,
        errors,
        currentCheck,
        canDismiss,
        confirmOpen,
        closeConfirm,
        changeCurrentPassword,
        verifyCurrentPassword,
        submit,
        confirmSave,
        logout,
    } = useChangePasswordForm({ open, required, onClose });

    if (!open) return null;

    const { checking, verified } = currentCheck;

    return (
        <>
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
                onClick={() => {
                    if (canDismiss) onClose?.();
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

                    <form onSubmit={submit} className="mt-5 space-y-4">
                        <div>
                            <label htmlFor="cp_current_password" className={LABEL_CLASS}>
                                Password Saat Ini
                            </label>
                            <PasswordInput
                                id="cp_current_password"
                                name="current_password"
                                autoComplete="current-password"
                                required
                                value={form.data.current_password}
                                onChange={(e) => changeCurrentPassword(e.target.value)}
                                onBlur={() => void verifyCurrentPassword()}
                                invalid={Boolean(errors.currentPassword)}
                                className={!errors.currentPassword && verified ? VERIFIED_CLASS : ''}
                            />
                            {checking && <p className="mt-1 text-xs text-slate-400">Memeriksa password...</p>}
                            {!checking && errors.currentPassword && (
                                <p className="mt-1 text-xs text-rose-600">{errors.currentPassword}</p>
                            )}
                            {!checking && !errors.currentPassword && verified && (
                                <p className="mt-1 text-xs text-emerald-600">Password saat ini sesuai.</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="cp_password" className={LABEL_CLASS}>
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
                                invalid={Boolean(errors.password)}
                            />
                            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
                        </div>

                        <div>
                            <label htmlFor="cp_password_confirmation" className={LABEL_CLASS}>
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
                                invalid={Boolean(errors.confirmation)}
                            />
                            {errors.confirmation && <p className="mt-1 text-xs text-rose-600">{errors.confirmation}</p>}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2">
                            {required ? (
                                <button
                                    type="button"
                                    onClick={logout}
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
                onCancel={closeConfirm}
            />
        </>
    );
}
