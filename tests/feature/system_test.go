package feature_test

import (
	"fmt"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/actions"
	"app/models"
	"app/tests"
)

func TestAuditLogMasksSecretsAndIsReadOnly(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	admin := makeUserWithRole(t, client, "Admin", "admin-sys@example.com", "password123", models.RoleAdmin)
	employee := makeUserWithRole(t, client, "Emp", "emp-sys@example.com", "password123", models.RoleEmployee)

	err := actions.RecordAudit(ctx, "updated", "user", &employee.ID, map[string]any{
		"password":    "plain-old",
		"secret_hash": "hash-old",
		"name":        "Old",
	}, map[string]any{
		"password": "plain-new",
		"name":     "New",
	})
	if err != nil {
		t.Fatal(err)
	}

	logEntry, err := model.Query[models.ActivityLog]().OrderByDesc("id").First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if logEntry.OldValues.V["password"] != "[REDACTED]" || logEntry.OldValues.V["secret_hash"] != "[REDACTED]" {
		t.Fatalf("expected secrets masked, got %v", logEntry.OldValues.V)
	}
	if logEntry.NewValues.V["password"] != "[REDACTED]" || logEntry.NewValues.V["name"] != "New" {
		t.Fatalf("unexpected new_values: %v", logEntry.NewValues.V)
	}

	client.ActingAs(&employee).Get("/audit-logs").AssertForbidden()
	client.ActingAs(&admin).Get("/audit-logs").AssertOK().AssertInertia("AuditLogs/Index")
	client.ActingAs(&admin).Get("/audit-logs?from=2020-01-01").
		AssertOK().
		AssertInertia("AuditLogs/Index").
		AssertProp("logs.total", 0)
}

func TestHolidaysAndSettingsCRUD(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	admin := makeUserWithRole(t, client, "Admin", "admin-hol@example.com", "password123", models.RoleAdmin)
	employee := makeUserWithRole(t, client, "Emp", "emp-hol@example.com", "password123", models.RoleEmployee)

	client.ActingAs(&employee).Get("/holidays").AssertForbidden()
	client.ActingAs(&admin).Get("/holidays").AssertOK().AssertInertia("Holidays/Index")

	client.ActingAs(&admin).PostJSON("/holidays", map[string]any{
		"date":         "2026-08-17",
		"name":         "Hari Kemerdekaan",
		"type":         models.HolidayNational,
		"is_recurring": true,
	}).AssertRedirect("/holidays")

	holiday, err := model.Query[models.Holiday]().WhereEq("name", "Hari Kemerdekaan").First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	// Duplicate date rejected.
	client.ActingAs(&admin).PostJSON("/holidays", map[string]any{
		"date": "2026-08-17",
		"name": "Duplicate",
		"type": models.HolidayCompany,
	}).AssertInvalid("date")

	client.ActingAs(&admin).PutJSON(fmt.Sprintf("/holidays/%d", holiday.ID), map[string]any{
		"date":         "2026-08-17",
		"name":         "HUT RI",
		"type":         models.HolidayNational,
		"is_recurring": true,
	}).AssertRedirect("/holidays")

	client.ActingAs(&admin).Delete(fmt.Sprintf("/holidays/%d", holiday.ID)).AssertRedirect("/holidays")
	client.AssertDatabaseMissing("holidays", db.Values{"id": holiday.ID})

	// Settings
	client.ActingAs(&employee).Get("/settings").AssertForbidden()
	client.ActingAs(&admin).Get("/settings").AssertOK().AssertInertia("Settings/Index")

	client.ActingAs(&admin).PutJSON("/settings", map[string]any{
		"group": "payroll",
		"values": map[string]any{
			"payroll.cutoff_day":       25,
			"payroll.overtime_divisor": 173,
		},
	}).AssertRedirect("/settings")

	client.AssertDatabaseHas("settings", db.Values{"key": "payroll.overtime_divisor"})
}
