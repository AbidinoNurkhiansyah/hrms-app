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

type roleSeed struct {
	name        string
	description string
	permissions []string
}

type permSeed struct {
	name  string
	group string
}

type userSeed struct {
	name  string
	email string
	role  string
}

func database(ctx context.Context) error {
	perms := []permSeed{
		{"users.view", "users"},
		{"users.manage", "users"},
		{"roles.manage", "users"},
		{"api_clients.manage", "users"},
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

	permByName := make(map[string]models.Permission, len(perms))
	for _, p := range perms {
		existing, err := model.Query[models.Permission]().WhereEq("name", p.name).First(ctx)
		if err != nil {
			existing = models.Permission{Name: p.name, Group: p.group}
			if err := model.Create(ctx, &existing); err != nil {
				return fmt.Errorf("seed permission %s: %w", p.name, err)
			}
		}
		permByName[p.name] = existing
	}

	allPermNames := make([]string, 0, len(perms))
	for _, p := range perms {
		allPermNames = append(allPermNames, p.name)
	}

	roles := []roleSeed{
		{name: models.RoleAdmin, description: "Full system access", permissions: allPermNames},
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
			permissions: []string{
				"directory.view", "leave.request", "overtime.request",
			},
		},
	}

	roleByName := make(map[string]models.Role, len(roles))
	for _, r := range roles {
		desc := r.description
		existing, err := model.Query[models.Role]().WhereEq("name", r.name).First(ctx)
		if err != nil {
			existing = models.Role{Name: r.name, Description: &desc}
			if err := model.Create(ctx, &existing); err != nil {
				return fmt.Errorf("seed role %s: %w", r.name, err)
			}
		}
		roleByName[r.name] = existing

		toAttach := make([]models.Permission, 0, len(r.permissions))
		for _, pn := range r.permissions {
			toAttach = append(toAttach, permByName[pn])
		}
		if _, err := model.AttachMissing(ctx, &existing, toAttach...); err != nil {
			return fmt.Errorf("attach permissions to %s: %w", r.name, err)
		}
	}

	passwordHash, err := hash.Make(ctx, "password")
	if err != nil {
		return err
	}

	users := []userSeed{
		{name: "System Admin", email: "admin@hrms.test", role: models.RoleAdmin},
		{name: "HR Manager", email: "hr@hrms.test", role: models.RoleHR},
		{name: "Department Manager", email: "manager@hrms.test", role: models.RoleManager},
		{name: "Finance Officer", email: "finance@hrms.test", role: models.RoleFinance},
		{name: "Employee User", email: "employee@hrms.test", role: models.RoleEmployee},
	}

	for _, u := range users {
		existing, err := model.Query[models.User]().WhereEq("email", u.email).First(ctx)
		if err != nil {
			existing = models.User{
				Name:     u.name,
				Email:    u.email,
				Password: passwordHash,
				IsActive: true,
			}
			if err := model.Create(ctx, &existing); err != nil {
				return fmt.Errorf("seed user %s: %w", u.email, err)
			}
		}

		if _, err := model.AttachMissing(ctx, &existing, roleByName[u.role]); err != nil {
			return fmt.Errorf("assign role %s to %s: %w", u.role, u.email, err)
		}
	}

	return nil
}
