import { Form, Head, Link, usePage } from '@inertiajs/react';
import type { SharedProps } from '../../types/auth';

export default function ForgotPassword() {
    const page = usePage<SharedProps>();
    const { name } = page.props;
    const status = typeof page.flash?.status === 'string' ? page.flash.status : null;

    return (
        <>
            <Head title="Lupa Password" />
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-6">
                    <div className="mb-5">
                        <h1 className="text-base font-semibold text-slate-900">Reset Password — {name || 'HRMS'}</h1>
                        <p className="mt-1 text-xs text-slate-500">
                            Masukkan alamat email akun Anda untuk menerima tautan reset password.
                        </p>
                    </div>

                    {status && (
                        <div className="mb-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                            {status}
                        </div>
                    )}

                    <Form action="/password/forgot" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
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
                                        placeholder="name@company.com"
                                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                    />
                                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="h-9 w-full cursor-pointer rounded bg-blue-600 text-sm font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing ? 'Mengirim...' : 'Kirim Tautan Reset'}
                                </button>
                            </>
                        )}
                    </Form>

                    <div className="mt-4 text-center">
                        <Link
                            href="/login"
                            className="text-xs font-medium text-slate-600 transition-colors duration-100 hover:text-slate-900"
                        >
                            Kembali ke halaman login
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
