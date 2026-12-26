package seeders

import (
	"context"
	"fmt"

	laravel "go.laravel.com"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

type permSeed struct {
	name  string
	group string
}

type roleSeed struct {
	name        string
	description string
	permissions []string
}

type userSeed struct {
	name  string
	email string
	role  string
}

var permissionSeeds = []permSeed{
	{models.PermUsersView, "users"},
	{models.PermUsersManage, "users"},
	{models.PermRolesManage, "users"},
	{models.PermAPIClientsManage, "users"},
	{"employees.view", "employees"},
	{"employees.create", "employees"},
	{"employees.edit", "employees"},
	{"employees.delete", "employees"},
	{"employees.manage", "employees"},
	{"profile_changes.approve", "employees"},
	{"departments.view", "organization"},
	{"departments.manage", "organization"},
	{"positions.view", "organization"},
	{"positions.manage", "organization"},
	{"directory.view", "organization"},
	{"attendance.view", "attendance"},
	{"attendance.manage", "attendance"},
	{"attendance.recap", "attendance"},
	{"shifts.manage", "attendance"},
	{"devices.manage", "attendance"},
	{"approvals.view", "approvals"},
	{"approvals.approve", "approvals"},
	{"approvals.manage_workflows", "approvals"},
	{"leave.view", "leave"},
	{"leave.request", "leave"},
	{"leave.approve", "leave"},
	{"leave.manage", "leave"},
	{"leave.manage_balances", "leave"},
	{"overtime.view", "overtime"},
	{"overtime.request", "overtime"},
	{"overtime.approve", "overtime"},
	{"overtime.manage", "overtime"},
	{"overtime.plan", "overtime"},
	{"payroll.view", "payroll"},
	{"payroll.manage", "payroll"},
	{"payroll.approve", "payroll"},
	{"payroll.mark_paid", "payroll"},
	{"payroll.export", "payroll"},
	{"audit.view", "system"},
	{"holidays.manage", "system"},
	{"settings.manage", "system"},
	{"reports.export", "system"},
}

var roleSeeds = []roleSeed{
	{
		name:        models.RoleAdmin,
		description: "Full system access",
		permissions: allPermissionNames(),
	},
	{
		name:        models.RoleHR,
		description: "Manage organization, employees, attendance, leave, overtime, and approvals",
		permissions: []string{
			"employees.view", "employees.create", "employees.edit", "employees.delete", "employees.manage", "profile_changes.approve",
			"departments.view", "departments.manage", "positions.view", "positions.manage", "directory.view",
			"attendance.view", "attendance.manage", "attendance.recap", "shifts.manage", "devices.manage",
			"approvals.view", "approvals.approve", "approvals.manage_workflows",
			"leave.view", "leave.request", "leave.approve", "leave.manage", "leave.manage_balances",
			"overtime.view", "overtime.request", "overtime.approve", "overtime.manage", "overtime.plan",
			"audit.view", "holidays.manage", "reports.export",
		},
	},
	{
		name:        models.RoleManager,
		description: "View team data and approve subordinate requests",
		permissions: []string{
			"employees.view", "departments.view", "positions.view", "directory.view",
			"attendance.view", "attendance.recap",
			"approvals.view", "approvals.approve",
			"leave.view", "leave.request", "leave.approve",
			"overtime.view", "overtime.request", "overtime.approve", "overtime.plan",
		},
	},
	{
		name:        models.RoleFinance,
		description: "Manage payroll, tax brackets, and view employee/attendance summaries",
		permissions: []string{
			"employees.view", "departments.view", "positions.view", "directory.view",
			"attendance.view", "attendance.recap",
			"overtime.view",
			"payroll.view", "payroll.manage", "payroll.approve", "payroll.mark_paid", "payroll.export",
			"reports.export",
		},
	},
	{
		name:        models.RoleEmployee,
		description: "Self-service employee access",
		permissions: []string{"directory.view", "leave.request", "overtime.request"},
	},
}

var userSeeds = []userSeed{
	{name: "System Admin", email: "admin@hrms.test", role: models.RoleAdmin},
	{name: "HR Manager", email: "hr@hrms.test", role: models.RoleHR},
	{name: "Department Manager", email: "manager@hrms.test", role: models.RoleManager},
	{name: "Finance Officer", email: "finance@hrms.test", role: models.RoleFinance},
	{name: "Employee User", email: "employee@hrms.test", role: models.RoleEmployee},
}

func allPermissionNames() []string {
	names := make([]string, len(permissionSeeds))
	for i, p := range permissionSeeds {
		names[i] = p.name
	}

	return names
}

func database(ctx context.Context) error {
	permissions, err := seedPermissions(ctx)
	if err != nil {
		return err
	}

	roles, err := seedRoles(ctx, permissions)
	if err != nil {
		return err
	}

	return seedUsers(ctx, roles)
}

func seedPermissions(ctx context.Context) (map[string]models.Permission, error) {
	byName := make(map[string]models.Permission, len(permissionSeeds))
	for _, p := range permissionSeeds {
		permission, err := model.Query[models.Permission]().WhereEq("name", p.name).First(ctx)
		if err != nil {
			permission = models.Permission{Name: p.name, Group: p.group}
			if err := model.Create(ctx, &permission); err != nil {
				return nil, fmt.Errorf("seed permission %s: %w", p.name, err)
			}
		}
		byName[p.name] = permission
	}

	return byName, nil
}

func seedRoles(ctx context.Context, permissions map[string]models.Permission) (map[string]models.Role, error) {
	byName := make(map[string]models.Role, len(roleSeeds))
	for _, seed := range roleSeeds {
		role, err := model.Query[models.Role]().WhereEq("name", seed.name).First(ctx)
		if err != nil {
			description := seed.description
			role = models.Role{Name: seed.name, Description: &description}
			if err := model.Create(ctx, &role); err != nil {
				return nil, fmt.Errorf("seed role %s: %w", seed.name, err)
			}
		}
		byName[seed.name] = role

		granted := make([]models.Permission, len(seed.permissions))
		for i, name := range seed.permissions {
			granted[i] = permissions[name]
		}
		if _, err := model.AttachMissing(ctx, &role, granted...); err != nil {
			return nil, fmt.Errorf("attach permissions to %s: %w", seed.name, err)
		}
	}

	return byName, nil
}

func seedUsers(ctx context.Context, roles map[string]models.Role) error {
	passwordHash, err := hash.Make(ctx, "password")
	if err != nil {
		return err
	}

	for _, seed := range userSeeds {
		user, err := model.Query[models.User]().WhereEq("email", seed.email).First(ctx)
		if err != nil {
			user = models.User{
				Name:     seed.name,
				Email:    seed.email,
				Password: passwordHash,
				IsActive: true,
			}
			if err := model.Create(ctx, &user); err != nil {
				return fmt.Errorf("seed user %s: %w", seed.email, err)
			}
		}

		if _, err := model.AttachMissing(ctx, &user, roles[seed.role]); err != nil {
			return fmt.Errorf("assign role %s to %s: %w", seed.role, seed.email, err)
		}
	}

	return nil
}
