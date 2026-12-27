package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_sessions_table", Run: createSessionsTable},
	{Name: "0001_01_01_000002_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000003_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_23_000001_create_rbac_tables", Run: createRBACTables},
	{Name: "2026_12_26_000001_create_system_tables", Run: createSystemTables},
	{Name: "2026_12_26_000002_create_organization_tables", Run: createOrganizationTables},
	{Name: "2026_12_26_000003_create_employee_tables", Run: createEmployeeTables},
}
