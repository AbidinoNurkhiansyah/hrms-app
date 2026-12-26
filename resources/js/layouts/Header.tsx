import { Bell } from 'lucide-react';
import type { AuthUser } from '../types/auth';

interface HeaderProps {
    title: string;
    user: AuthUser | null;
    unreadCount: number;
}

export default function Header({ title, user, unreadCount }: HeaderProps) {
    return (
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
            <h1 className="text-base font-semibold text-slate-900">{title}</h1>
            <div className="flex items-center gap-3 text-xs text-slate-600">
                <a
                    href="mailto:helpdesk@hrms.local?subject=HRMS%20Support"
                    className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                >
                    Helpdesk
                </a>
                <div
                    className="relative inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-500"
                    title="Notifications (Fase 4)"
                >
                    <Bell className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 rounded bg-rose-600 px-1 font-mono text-[10px] font-medium text-white">
                            {unreadCount}
                        </span>
                    )}
                </div>
                <span className="hidden font-mono tabular-nums text-slate-500 sm:inline">
                    {user?.roles?.join(' · ')}
                </span>
            </div>
        </header>
    );
}
