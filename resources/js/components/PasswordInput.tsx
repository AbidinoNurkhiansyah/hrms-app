import { Eye, EyeOff } from 'lucide-react';
import { type InputHTMLAttributes, useState } from 'react';

const INVALID_CLASS = 'border-rose-400 focus:border-rose-500 focus:ring-rose-500';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    invalid?: boolean;
}

export default function PasswordInput({ className = '', invalid = false, ...props }: PasswordInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                {...props}
                type={visible ? 'text' : 'password'}
                className={`h-9 w-full rounded border border-slate-200 bg-white pr-9 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 ${invalid ? INVALID_CLASS : ''} ${className}`}
            />
            <button
                type="button"
                tabIndex={-1}
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute inset-y-0 right-0 flex w-9 cursor-pointer items-center justify-center text-slate-400 transition-colors duration-100 hover:text-slate-700"
            >
                {visible ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
            </button>
        </div>
    );
}
