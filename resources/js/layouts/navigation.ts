export interface NavItem {
    label: string;
    href: string;
    permission?: string;
    /** Phase badge for modules that are not built yet; such items render as non-links. */
    badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Users', href: '/users', permission: 'users.view' },
    { label: 'Roles & Permissions', href: '/roles', permission: 'roles.manage' },
    { label: 'API Clients', href: '/api-clients', permission: 'api_clients.manage' },
    { label: 'Employees', href: '#', permission: 'employees.view', badge: 'F2' },
    { label: 'Organization', href: '#', permission: 'departments.view', badge: 'F2' },
    { label: 'Attendance', href: '#', badge: 'F3' },
    { label: 'Approvals', href: '#', permission: 'approvals.view', badge: 'F3' },
    { label: 'Leave', href: '#', badge: 'F3' },
    { label: 'Overtime', href: '#', badge: 'F3' },
    { label: 'Payroll', href: '#', permission: 'payroll.view', badge: 'F4' },
    { label: 'Reports', href: '#', permission: 'reports.export', badge: 'F4' },
    { label: 'Settings', href: '#', permission: 'settings.manage', badge: 'F2' },
];

export function isNavActive(url: string, href: string): boolean {
    return href !== '#' && (url === href || url.startsWith(href + '/') || url.startsWith(href + '?'));
}
