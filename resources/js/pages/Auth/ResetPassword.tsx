import { Head, Link, useForm } from '@inertiajs/react';
import PasswordInput from '../../components/PasswordInput';

interface ResetPasswordProps {
    token: string;
    email: string;
    valid: boolean;
}

export default function ResetPassword({ token, email, valid }: ResetPasswordProps) {
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.clearErrors();

        if (form.data.password !== form.data.password_confirmation) {
            form.setError('password_confirmation', 'Konfirmasi password tidak cocok dengan password baru.');
            return;
        }

        form.post('/password/reset', {
            replace: true,
        });
    }

    return (
        <>
            <Head title="Atur Ulang Password" />
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-6">
                    <div className="mb-5">
                        <h1 className="text-base font-semibold text-slate-900">Atur Ulang Password</h1>
                        <p className="mt-1 text-xs text-slate-500">Buat password baru untuk akun Anda.</p>
                    </div>

                    {!valid ? (
                        <div className="space-y-4">
                            <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                                Tautan reset password tidak valid atau sudah kedaluwarsa.
                            </div>
                            <div className="space-y-2">
                                <Link
                                    href="/password/forgot"
                                    className="inline-flex h-9 w-full items-center justify-center rounded bg-blue-600 text-sm font-medium text-white transition-colors duration-100 hover:bg-blue-700"
                                >
                                    Minta Tautan Baru
                                </Link>
                                <Link
                                    href="/login"
                                    className="inline-flex h-9 w-full items-center justify-center rounded border border-slate-200 bg-white text-sm font-medium text-slate-700 transition-colors duration-100 hover:bg-slate-100"
                                >
                                    Kembali ke Login
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label htmlFor="email" className="mb-1 block text-xs font-medium text-slate-700">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={form.data.email}
                                    readOnly
                                    autoComplete="username"
                                    className="h-9 w-full rounded border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600"
                                />
                                {form.errors.email && <p className="mt-1 text-xs text-rose-600">{form.errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="password" className="mb-1 block text-xs font-medium text-slate-700">
                                    Password Baru
                                </label>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    className={
                                        form.errors.password
                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                                            : ''
                                    }
                                />
                                {form.errors.password && (
                                    <p className="mt-1 text-xs text-rose-600">{form.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password_confirmation"
                                    className="mb-1 block text-xs font-medium text-slate-700"
                                >
                                    Konfirmasi Password Baru
                                </label>
                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    value={form.data.password_confirmation}
                                    onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                    className={
                                        form.errors.password_confirmation
                                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                                            : ''
                                    }
                                />
                                {form.errors.password_confirmation && (
                                    <p className="mt-1 text-xs text-rose-600">{form.errors.password_confirmation}</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="h-9 w-full cursor-pointer rounded bg-blue-600 text-sm font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Menyimpan...' : 'Reset Password'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}
