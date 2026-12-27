package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestOrganizationCRUDAndGuards(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	client.Seed("database")
	admin, _ := model.Query[models.User]().WhereEq("email", "admin@hrms.test").First(ctx)
	finance, _ := model.Query[models.User]().WhereEq("email", "finance@hrms.test").First(ctx)
	employee, _ := model.Query[models.User]().WhereEq("email", "employee@hrms.test").First(ctx)

	// RBAC: Employee blocked, Finance read-only.
	client.ActingAs(&employee).Get("/departments").AssertForbidden()
	client.ActingAs(&finance).Get("/departments").AssertOK().AssertInertia("Departments/Index")
	client.ActingAs(&finance).PostJSON("/departments", map[string]any{"code": "FIN", "name": "Blocked", "is_active": true}).AssertForbidden()

	// Create parent and child department.
	client.ActingAs(&admin).PostJSON("/departments", map[string]any{
		"code": "DIR", "name": "Directorate", "is_active": true,
	}).AssertRedirect("/departments")

	parent, err := model.Query[models.Department]().WhereEq("code", "DIR").First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&admin).PostJSON("/departments", map[string]any{
		"code": "ENG", "name": "Engineering", "parent_id": parent.ID, "is_active": true,
	}).AssertRedirect("/departments")

	child, err := model.Query[models.Department]().WhereEq("code", "ENG").First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	// Self-parent and cycle rejected.
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/departments/%d", parent.ID), map[string]any{
		"code": "DIR", "name": "Directorate", "parent_id": parent.ID, "is_active": true,
	}).AssertInvalid("parent_id")

	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/departments/%d", parent.ID), map[string]any{
		"code": "DIR", "name": "Directorate", "parent_id": child.ID, "is_active": true,
	}).AssertInvalid("parent_id")

	// Positions salary range validation.
	client.ActingAs(&admin).PostJSON("/positions", map[string]any{
		"code": "DEV", "name": "Developer", "level": 2, "min_salary": 20000000, "max_salary": 10000000, "is_active": true,
	}).AssertInvalid("min_salary")

	client.ActingAs(&admin).PostJSON("/positions", map[string]any{
		"code": "DEV", "name": "Developer", "level": 2, "min_salary": 10000000, "max_salary": 20000000, "department_id": child.ID, "is_active": true,
	}).AssertRedirect("/positions")
	client.AssertDatabaseHas("positions", db.Values{"code": "DEV"})

	// Employment types CRUD.
	client.ActingAs(&admin).Get("/employment-types").AssertOK().AssertInertia("EmploymentTypes/Index")
	client.ActingAs(&admin).PostJSON("/employment-types", map[string]any{
		"code": "PERM", "name": "Permanent", "is_permanent": true, "include_in_payroll": true, "is_active": true,
	}).AssertRedirect("/employment-types")
	client.AssertDatabaseHas("employment_types", db.Values{"code": "PERM"})

	// Soft-delete guards: parent department with child cannot be deleted.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/departments/%d", parent.ID)).AssertInvalid("department")

	// Soft-delete unused child department, then parent department succeeds.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/departments/%d", child.ID)).AssertRedirect("/departments")
	client.Refresh(&child)
	if child.DeletedAt == nil || child.IsActive {
		t.Fatalf("expected child department soft-deleted, got deleted_at=%v is_active=%v", child.DeletedAt, child.IsActive)
	}
	client.ActingAs(&admin).Delete(fmt.Sprintf("/departments/%d", parent.ID)).AssertRedirect("/departments")
	client.Refresh(&parent)
	if parent.DeletedAt == nil || parent.IsActive {
		t.Fatalf("expected parent department soft-deleted, got deleted_at=%v is_active=%v", parent.DeletedAt, parent.IsActive)
	}

	// Soft-delete position and employment type.
	pos, err := model.Query[models.Position]().WhereEq("code", "DEV").First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	client.ActingAs(&admin).Delete(fmt.Sprintf("/positions/%d", pos.ID)).AssertRedirect("/positions")
	client.Refresh(&pos)
	if pos.DeletedAt == nil || pos.IsActive {
		t.Fatalf("expected position soft-deleted, got deleted_at=%v is_active=%v", pos.DeletedAt, pos.IsActive)
	}

	et, err := model.Query[models.EmploymentType]().WhereEq("code", "PERM").First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	client.ActingAs(&admin).Delete(fmt.Sprintf("/employment-types/%d", et.ID)).AssertRedirect("/employment-types")
	client.Refresh(&et)
	if et.DeletedAt == nil || et.IsActive {
		t.Fatalf("expected employment type soft-deleted, got deleted_at=%v is_active=%v", et.DeletedAt, et.IsActive)
	}
}
