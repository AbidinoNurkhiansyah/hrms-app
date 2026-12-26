import { Link } from '@inertiajs/react';
import { KeyRound, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { AuthUser } from '../types/auth';
import { type NavItem, type NavSection, isNavActive } from './navigation';

interface SidebarProps {
    appName: string;
    user: AuthUser | null;
    sections: NavSection[];
    url: string;
    collapsed: boolean;
    onToggle: () => void;
    onChangePassword: () => void;
    onLogout: () => void;
}

export default function Sidebar({
    appName,
    user,
    sections,
    url,
    collapsed,
    onToggle,
    onChangePassword,
    onLogout,
}: SidebarProps) {
    return (
        <aside
            className={`flex shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-150 ${
                collapsed ? 'w-16' : 'w-60'
            }`}
        >
            <div
                className={`flex h-14 shrink-0 items-center border-b border-slate-200 ${
                    collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4'
                }`}
            >
                {!collapsed && (
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded bg-blue-600 text-xs font-semibold text-white">
                            HR
                        </span>
                        <span className="truncate text-sm font-semibold tracking-tight text-slate-900">{appName}</span>
                    </div>
                )}
                <button
                    type="button"
                    onClick={onToggle}
                    title={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
                    aria-label={collapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                >
                    {collapsed ? (
                        <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                        <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                </button>
            </div>

            <nav className={`no-scrollbar flex-1 overflow-y-auto p-2.5 ${collapsed ? 'space-y-2' : 'space-y-4'}`}>
                {sections.map((section, idx) => (
                    <div
                        key={section.title}
                        className={collapsed && idx > 0 ? 'border-t border-slate-100 pt-2' : undefined}
                    >
                        {!collapsed && (
                            <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                {section.title}
                            </p>
                        )}
                        <div className="space-y-0.5">
                            {section.items.map((item) => (
                                <SidebarItem key={item.label} item={item} url={url} collapsed={collapsed} />
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-slate-200 p-3">
                {collapsed ? (
                    <div className="flex flex-col items-center gap-1.5">
                        <button
                            type="button"
                            onClick={onChangePassword}
                            title="Ganti Password"
                            aria-label="Ganti Password"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-blue-600 transition-colors duration-100 hover:bg-slate-100"
                        >
                            <KeyRound className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={onLogout}
                            title="Logout"
                            aria-label="Logout"
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-slate-200 bg-white text-slate-600 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900"
                        >
                            <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                    </div>
                ) : (
                    <>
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
                    </>
                )}
            </div>
        </aside>
    );
}

function SidebarItem({ item, url, collapsed }: { item: NavItem; url: string; collapsed: boolean }) {
    const Icon = item.icon;

    if (!item.href) {
        return (
            <div
                title={item.badge ? `${item.label} (${item.badge})` : item.label}
                className={`flex items-center rounded py-1.5 text-[13px] font-medium text-slate-400 ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                }`}
            >
                <span className="flex items-center gap-2.5 truncate">
                    <Icon className="h-4 w-4 shrink-0 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && (
                    <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {item.badge}
                    </span>
                )}
            </div>
        );
    }

    const active = isNavActive(url, item.href);

    return (
        <Link
            href={item.href}
            title={collapsed ? item.label : undefined}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center rounded border py-1.5 text-[13px] font-medium transition-colors duration-100 ${
                collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
            } ${
                active
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
        >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {!collapsed && <span className="truncate">{item.label}</span>}
        </Link>
    );
}
