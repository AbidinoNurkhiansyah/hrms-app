import {
    BarChart3,
    Briefcase,
    Building2,
    Calendar,
    CalendarCheck,
    CheckCircle2,
    Clock,
    CreditCard,
    FileText,
    KeyRound,
    LayoutGrid,
    type LucideIcon,
    Settings,
    ShieldCheck,
    Tag,
    Timer,
    User,
    UserCog,
    Users,
} from 'lucide-react';

export interface NavItem {
    label: string;
    icon: LucideIcon;
    href?: string;
    permission?: string;
    badge?: string;
}

export interface NavSection {
    title: string;
    items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
    {
        title: 'Utama',
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
            { label: 'Profil Saya', href: '/profile', icon: User },
        ],
    },
    {
        title: 'Kepegawaian',
        items: [{ label: 'Employees', href: '/employees', icon: Users, permission: 'employees.view' }],
    },
    {
        title: 'Organisasi',
        items: [
            { label: 'Departments', href: '/departments', icon: Building2, permission: 'departments.view' },
            { label: 'Positions', href: '/positions', icon: Briefcase, permission: 'positions.view' },
            { label: 'Employment Types', href: '/employment-types', icon: Tag, permission: 'departments.view' },
        ],
    },
    {
        title: 'Akses & Keamanan',
        items: [
            { label: 'Users', href: '/users', icon: UserCog, permission: 'users.view' },
            { label: 'Roles & Permissions', href: '/roles', icon: ShieldCheck, permission: 'roles.manage' },
            { label: 'API Clients', href: '/api-clients', icon: KeyRound, permission: 'api_clients.manage' },
        ],
    },
    {
        title: 'Sistem',
        items: [
            { label: 'Holidays', href: '/holidays', icon: Calendar, permission: 'holidays.manage' },
            { label: 'Audit Logs', href: '/audit-logs', icon: FileText, permission: 'audit.view' },
            { label: 'Settings', href: '/settings', icon: Settings, permission: 'settings.manage' },
        ],
    },
    {
        title: 'Fase Berikutnya',
        items: [
            { label: 'Attendance', icon: Clock, badge: 'F3' },
            { label: 'Approvals', icon: CheckCircle2, permission: 'approvals.view', badge: 'F3' },
            { label: 'Leave', icon: CalendarCheck, badge: 'F3' },
            { label: 'Overtime', icon: Timer, badge: 'F3' },
            { label: 'Payroll', icon: CreditCard, permission: 'payroll.view', badge: 'F4' },
            { label: 'Reports', icon: BarChart3, permission: 'reports.export', badge: 'F4' },
        ],
    },
];

export function filterNavSections(can: (permission: string) => boolean): NavSection[] {
    return NAV_SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((item) => !item.permission || can(item.permission)),
    })).filter((section) => section.items.length > 0);
}

export function isNavActive(url: string, href: string): boolean {
    return url === href || url.startsWith(`${href}/`) || url.startsWith(`${href}?`);
}
