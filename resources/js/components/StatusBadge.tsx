import type { ReactNode } from 'react';

const TONES = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    neutral: 'border-slate-200 bg-slate-100 text-slate-600',
    danger: 'border-rose-200 bg-rose-50 text-rose-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
} as const;

interface StatusBadgeProps {
    tone: keyof typeof TONES;
    children: ReactNode;
}

export default function StatusBadge({ tone, children }: StatusBadgeProps) {
    return (
        <span
            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${TONES[tone]}`}
        >
            {children}
        </span>
    );
}
