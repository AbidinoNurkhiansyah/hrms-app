package feature_test

import (
	"fmt"
	"testing"
	"time"

	"go.laravel.com/date"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestUsersManagementRequiresPermission(t *testing.T) {
	client := tests.New(t)
	employee := makeUserWithRole(t, client, "Regular Emp", "emp@example.com", "password123", models.RoleEmployee)

	client.Get("/users").AssertRedirect("/login")
	client.ActingAs(&employee).Get("/users").AssertForbidden()
	client.ActingAs(&employee).PostJSON("/users", map[string]any{
		"name": "Blocked",
	}).AssertForbidden()
}

func TestAdminCanManageUsersAndUnlock(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	admin := makeUserWithRole(t, client, "Admin", "admin@example.com", "password123", models.RoleAdmin)
	hrRole := models.Role{Name: models.RoleHR}
	if err := model.Create(ctx, &hrRole); err != nil {
		t.Fatal(err)
	}
	empRole := models.Role{Name: models.RoleEmployee}
	if err := model.Create(ctx, &empRole); err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&admin).Get("/users").AssertOK().AssertInertia("Users/Index")

	// Create user with multiple roles.
	client.ActingAs(&admin).PostJSON("/users", map[string]any{
		"name":                 "Budi HR",
		"email":                "budi@example.com",
		"password":             "secret123",
		"role_ids":             []int64{hrRole.ID, empRole.ID},
		"is_active":            true,
		"must_change_password": true,
	}).AssertRedirect("/users")

	created, err := model.Query[models.User]().WhereEq("email", "budi@example.com").First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	roleNames, err := created.RoleNames(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if len(roleNames) != 2 {
		t.Fatalf("expected 2 roles, got %v", roleNames)
	}

	// Filter users by search, role, and status (verifies refactored list.go).
	client.ActingAs(&admin).Get("/users?search=budi&role=HR&status=must_change_password").
		AssertOK().
		AssertInertia("Users/Index").
		AssertProp("users.total", 1)

	client.ActingAs(&admin).Get("/users?search=not-found-xyz").
		AssertOK().
		AssertInertia("Users/Index").
		AssertProp("users.total", 0)

	// Update user and sync roles down to 1.
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/users/%d", created.ID), map[string]any{
		"name":                 "Budi Updated",
		"email":                "budi@example.com",
		"role_ids":             []int64{hrRole.ID},
		"is_active":            true,
		"must_change_password": false,
	}).AssertRedirect("/users")

	client.Refresh(&created)
	if created.Name != "Budi Updated" || created.MustChangePassword {
		t.Fatalf("expected updated user fields, got name=%s mustChange=%v", created.Name, created.MustChangePassword)
	}

	// Lock user and unlock via sub-resource.
	until := date.Now(ctx).Add(15 * time.Minute)
	created.FailedLoginAttempts = 5
	created.LockedUntil = &until
	if err := model.Save(ctx, &created); err != nil {
		t.Fatal(err)
	}

	client.ActingAs(&admin).Post(fmt.Sprintf("/users/%d/unlock", created.ID), nil).AssertRedirect("/users")
	client.Refresh(&created)
	if created.FailedLoginAttempts != 0 || created.LockedUntil != nil {
		t.Fatal("expected user to be unlocked")
	}

	// Cannot delete self.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/users/%d", admin.ID)).AssertInvalid("user")

	// Can soft-delete other user (hidden from index, cannot log in, row kept with deleted_at).
	client.ActingAs(&admin).Delete(fmt.Sprintf("/users/%d", created.ID)).AssertRedirect("/users")
	client.Refresh(&created)
	if created.DeletedAt == nil || created.IsActive {
		t.Fatalf("expected user to be soft-deleted and inactive, got deleted_at=%v is_active=%v", created.DeletedAt, created.IsActive)
	}
	client.ActingAs(&admin).Get("/users?search=budi").
		AssertOK().
		AssertInertia("Users/Index").
		AssertProp("users.total", 0)
	client.PostJSON("/login", map[string]any{
		"email":    "budi@example.com",
		"password": "secret123",
	}).AssertInvalid("email")
}

func TestLastActiveAdminCannotBeDeactivatedOrDemoted(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	admin := makeUserWithRole(t, client, "Solo Admin", "solo-admin@example.com", "password123", models.RoleAdmin)
	hrRole := models.Role{Name: models.RoleHR}
	if err := model.Create(ctx, &hrRole); err != nil {
		t.Fatal(err)
	}
	adminRole, err := model.Query[models.Role]().WhereEq("name", models.RoleAdmin).First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	// Cannot deactivate the last active admin.
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/users/%d", admin.ID), map[string]any{
		"name":                 admin.Name,
		"email":                admin.Email,
		"role_ids":             []int64{adminRole.ID},
		"is_active":            false,
		"must_change_password": false,
	}).AssertInvalid("is_active")

	// Cannot revoke admin role from the last active admin.
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/users/%d", admin.ID), map[string]any{
		"name":                 admin.Name,
		"email":                admin.Email,
		"role_ids":             []int64{hrRole.ID},
		"is_active":            true,
		"must_change_password": false,
	}).AssertInvalid("role_ids")

	// Once a second active admin exists, self-demotion is still blocked,
	// but the other admin can demote the first admin.
	backupAdmin := makeUserWithRole(t, client, "Backup Admin", "backup-admin@example.com", "password123", models.RoleAdmin)
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/users/%d", admin.ID), map[string]any{
		"name":                 admin.Name,
		"email":                admin.Email,
		"role_ids":             []int64{hrRole.ID},
		"is_active":            true,
		"must_change_password": false,
	}).AssertInvalid("role_ids")

	client.ActingAs(&backupAdmin).PutJSON(fmt.Sprintf("/users/%d", admin.ID), map[string]any{
		"name":                 admin.Name,
		"email":                admin.Email,
		"role_ids":             []int64{hrRole.ID},
		"is_active":            true,
		"must_change_password": false,
	}).AssertRedirect("/users")
}
