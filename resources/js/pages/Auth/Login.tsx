import { Form, Head, usePage } from '@inertiajs/react';
import type { SharedProps } from '../../types/auth';

export default function Login() {
    const { name } = usePage<SharedProps>().props;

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
                            <h1 className="text-base font-semibold text-slate-900">
                                {name || 'HRMS'}
                            </h1>
                            <p className="text-xs text-slate-500">
                                Human Resource Information System
                            </p>
                        </div>
                    </div>

                    <Form action="/login" method="post" className="space-y-4">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-1 block text-xs font-medium text-slate-700"
                                    >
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
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-1 block text-xs font-medium text-slate-700"
                                    >
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        placeholder="••••••••"
                                        className="h-9 w-full rounded border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <label className="flex items-center gap-2 text-xs text-slate-600">
                                    <input
                                        type="checkbox"
                                        name="remember"
                                        value="1"
                                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                                    />
                                    Ingat sesi saya
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="h-9 w-full cursor-pointer rounded bg-blue-600 text-sm font-medium text-white transition-colors duration-100 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </>
    );
}
