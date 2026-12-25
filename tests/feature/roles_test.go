package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestRolesAndPermissionsManagement(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	admin := makeUserWithRole(t, client, "Admin", "admin@example.com", "password123", models.RoleAdmin)
	employee := makeUserWithRole(t, client, "Emp", "emp@example.com", "password123", models.RoleEmployee)

	p1 := models.Permission{Name: "employees.view", Group: "employees"}
	p2 := models.Permission{Name: "departments.view", Group: "organization"}
	if err := model.Create(ctx, &p1); err != nil {
		t.Fatal(err)
	}
	if err := model.Create(ctx, &p2); err != nil {
		t.Fatal(err)
	}

	// Non-admin gets 403.
	client.ActingAs(&employee).Get("/roles").AssertForbidden()

	// Admin views roles page.
	client.ActingAs(&admin).Get("/roles").AssertOK().AssertInertia("Roles/Index")

	// Create custom role.
	client.ActingAs(&admin).PostJSON("/roles", map[string]any{
		"name":        "Auditor",
		"description": "Read-only audit access",
	}).AssertRedirect("/roles")

	role, err := model.Query[models.Role]().WhereEq("name", "Auditor").First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	// View edit role page with permission matrix.
	client.ActingAs(&admin).Get(fmt.Sprintf("/roles/%d/edit", role.ID)).AssertOK().AssertInertia("Roles/Edit")

	// Sync permissions on role.
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/roles/%d/permissions", role.ID), map[string]any{
		"permission_ids": []int64{p1.ID, p2.ID},
	}).AssertRedirect(fmt.Sprintf("/roles/%d/edit", role.ID))

	client.AssertDatabaseHas("role_permissions", db.Values{
		"role_id":       role.ID,
		"permission_id": p1.ID,
	})
	client.AssertDatabaseHas("role_permissions", db.Values{
		"role_id":       role.ID,
		"permission_id": p2.ID,
	})

	// Protect admin role from rename and deletion.
	adminRole, err := model.Query[models.Role]().WhereEq("name", models.RoleAdmin).First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/roles/%d", adminRole.ID), map[string]any{
		"name": "renamed-admin",
	}).AssertInvalid("name")
	client.ActingAs(&admin).Delete(fmt.Sprintf("/roles/%d", adminRole.ID)).AssertInvalid("role")

	// Delete custom role.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/roles/%d", role.ID)).AssertRedirect("/roles")
	client.AssertDatabaseMissing("roles", db.Values{"id": role.ID})
}
