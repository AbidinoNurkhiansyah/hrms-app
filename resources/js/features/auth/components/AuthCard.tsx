import type { ReactNode } from 'react';

export default function AuthCard({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
            <div className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-6">{children}</div>
        </div>
    );
}
