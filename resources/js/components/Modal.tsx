import type { ReactNode } from 'react';

const SIZES = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
} as const;

interface ModalProps {
    title: string;
    onClose: () => void;
    size?: keyof typeof SIZES;
    children: ReactNode;
}

export default function Modal({ title, onClose, size = 'md', children }: ModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
            <div
                className={`max-h-[90vh] w-full overflow-y-auto ${SIZES[size]} rounded-md border border-slate-200 bg-white p-5`}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="cursor-pointer text-xs text-slate-500 hover:text-slate-900"
                    >
                        Tutup
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}
