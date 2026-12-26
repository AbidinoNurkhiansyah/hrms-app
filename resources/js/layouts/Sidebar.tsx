import { Link } from '@inertiajs/react';
import type { AuthUser } from '../types/auth';
import { type NavItem, isNavActive } from './navigation';

interface SidebarProps {
    appName: string;
    user: AuthUser | null;
    items: NavItem[];
    url: string;
    onChangePassword: () => void;
    onLogout: () => void;
}

export default function Sidebar({ appName, user, items, url, onChangePassword, onLogout }: SidebarProps) {
    return (
        <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
            <div className="flex h-14 items-center gap-2 border-b border-slate-200 px-4">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-blue-600 text-xs font-semibold text-white">
                    HR
                </span>
                <span className="truncate text-sm font-semibold tracking-tight text-slate-900">{appName}</span>
            </div>

            <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
                {items.map((item) =>
                    item.href === '#' ? (
                        <div
                            key={item.label}
                            className="flex items-center justify-between rounded px-3 py-2 text-[13px] font-medium text-slate-400"
                        >
                            <span>{item.label}</span>
                            {item.badge && (
                                <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                                    {item.badge}
                                </span>
                            )}
                        </div>
                    ) : (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`flex items-center justify-between rounded px-3 py-2 text-[13px] font-medium transition-colors duration-100 ${
                                isNavActive(url, item.href)
                                    ? 'border border-blue-200 bg-blue-50 text-blue-700'
                                    : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                        >
                            <span>{item.label}</span>
                        </Link>
                    ),
                )}
            </nav>

            <div className="border-t border-slate-200 p-3">
                <div className="mb-2">
                    <p className="truncate text-[13px] font-medium text-slate-900">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email}</p>
                </div>
                <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-700">
                        {user?.roles?.[0] ?? 'User'}
                    </span>
                    <button
                        type="button"
                        onClick={onChangePassword}
                        className="cursor-pointer text-xs font-medium text-blue-600 transition-colors duration-100 hover:text-blue-700"
                    >
                        Ganti Password
                    </button>
                </div>
                <button
                    type="button"
                    onClick={onLogout}
                    className="w-full cursor-pointer rounded border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-medium text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                >
                    Logout
                </button>
            </div>
        </aside>
    );
}
