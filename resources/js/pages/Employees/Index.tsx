import { Head } from '@inertiajs/react';
import Pagination, { type Paginated } from '../../components/Pagination';
import {
    type EmployeeFilters,
    type EmployeeRef,
    type EmployeeRow,
    EmployeesTable,
    EmployeesToolbar,
} from '../../features/employees';
import { usePermissions } from '../../hooks/usePermissions';
import AppLayout from '../../layouts/AppLayout';

export default function EmployeesIndex({
    employees,
    departments,
    positions,
    filters,
}: {
    employees: Paginated<EmployeeRow>;
    departments: EmployeeRef[];
    positions: EmployeeRef[];
    filters: EmployeeFilters;
}) {
    const { can } = usePermissions();

    return (
        <AppLayout title="Employees">
            <Head title="Employees" />
            <EmployeesToolbar
                filters={filters}
                departments={departments}
                positions={positions}
                canCreate={can('employees.create')}
            />
            <EmployeesTable employees={employees.data} />
            <Pagination paginator={employees} />
        </AppLayout>
    );
}
