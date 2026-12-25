package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestAPIClientsManagementAndRotation(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	admin := makeUserWithRole(t, client, "Admin", "admin@example.com", "password123", models.RoleAdmin)
	employee := makeUserWithRole(t, client, "Emp", "emp@example.com", "password123", models.RoleEmployee)

	client.ActingAs(&employee).Get("/api-clients").AssertForbidden()
	client.ActingAs(&admin).Get("/api-clients").AssertOK().AssertInertia("ApiClients/Index")

	client.ActingAs(&admin).PostJSON("/api-clients", map[string]any{
		"name":      "FP-GATE-01",
		"scopes":    []string{"attendance:ingest"},
		"is_active": true,
	}).AssertRedirect("/api-clients")

	apiClient, err := model.Query[models.APIClient]().WhereEq("name", "FP-GATE-01").First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if apiClient.ClientID == "" || apiClient.SecretHash == "" {
		t.Fatal("expected generated client_id and secret_hash")
	}
	originalHash := apiClient.SecretHash

	// Update API client.
	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/api-clients/%d", apiClient.ID), map[string]any{
		"name":      "FP-GATE-01-RENAMED",
		"scopes":    []string{"attendance:ingest", "directory:read"},
		"is_active": false,
	}).AssertRedirect("/api-clients")

	client.Refresh(&apiClient)
	if apiClient.Name != "FP-GATE-01-RENAMED" || apiClient.IsActive {
		t.Fatalf("expected updated api client, got name=%s active=%v", apiClient.Name, apiClient.IsActive)
	}

	// Rotate secret.
	client.ActingAs(&admin).Post(fmt.Sprintf("/api-clients/%d/rotate", apiClient.ID), nil).AssertRedirect("/api-clients")
	client.Refresh(&apiClient)
	if apiClient.SecretHash == originalHash {
		t.Fatal("expected secret_hash to change after rotation")
	}

	// Delete API client.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/api-clients/%d", apiClient.ID)).AssertRedirect("/api-clients")
}

func TestDefaultDatabaseSeederCreatesFiveRolesAndUsers(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	client.Seed("database")
	// Running twice verifies idempotency.
	client.Seed("database")

	roleCount, err := model.Query[models.Role]().Count(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if roleCount != 5 {
		t.Fatalf("expected 5 default roles, got %d", roleCount)
	}

	userCount, err := model.Query[models.User]().Count(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if userCount != 5 {
		t.Fatalf("expected 5 default users, got %d", userCount)
	}
}
