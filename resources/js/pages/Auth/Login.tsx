import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PasswordInput from '../../components/PasswordInput';
import type { SharedProps } from '../../types/auth';

export default function Login() {
    const page = usePage<SharedProps>();
    const { name } = page.props;
    const status =
        typeof page.flash?.status === 'string'
            ? page.flash.status
            : typeof page.props.status === 'string'
              ? page.props.status
              : null;

    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const pageErrors = (page.props.errors ?? {}) as Record<string, string | undefined>;
    const emailError = form.errors.email ?? pageErrors.email;
    const passwordError = form.errors.password ?? pageErrors.password;
    const topError = emailError ?? passwordError;

    function submit(e: React.FormEvent) {
        e.preventDefault();
        form.post('/login', {
            replace: true,
            onError: () => {
                form.reset('password');
            },
        });
    }

    return (
        <>
            <Head title="Sign In" />
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-6">
                    <div className="mb-6 flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-xs font-semibold text-white">
                            HR
                        </span>
                        <div>
                            <h1 className="text-base font-semibold text-slate-900">{name || 'HRMS'}</h1>
                            <p className="text-xs text-slate-500">Human Resource Information System</p>
                        </div>
                    </div>

                    {status && (
                        <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                            {status}
                        </div>
                    )}

                    {topError && (
                        <div
                            role="alert"
                            className="mb-4 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                        >
                            {topError}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="mb-1 block text-xs font-medium text-slate-700">
                                Email
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={form.data.email}
                                onChange={(e) => form.setData('email', e.target.value)}
                                placeholder="name@company.com"
                                className={`h-9 w-full rounded border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 ${
                                    emailError
                                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                                        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600'
                                }`}
                            />
                            {emailError && <p className="mt-1 text-xs text-rose-600">{emailError}</p>}
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label htmlFor="password" className="block text-xs font-medium text-slate-700">
                                    Password
                                </label>
                                <Link
                                    href="/password/forgot"
                                    className="text-xs font-medium text-blue-600 transition-colors duration-100 hover:text-blue-700"
                                >
                                    Lupa password?
                                </Link>
                            </div>
                            <PasswordInput
                                id="password"
                                name="password"
                                autoComplete="current-password"
                                required
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                placeholder="••••••••"
                                className={
                                    passwordError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500' : ''
                                }
                            />
                            {passwordError && <p className="mt-1 text-xs text-rose-600">{passwordError}</p>}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-slate-600">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={form.data.remember}
                                onChange={(e) => form.setData('remember', e.target.checked)}
                                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                            />
                            Ingat sesi saya
                        </label>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-9 w-full cursor-pointer rounded bg-blue-600 text-sm font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {form.processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
