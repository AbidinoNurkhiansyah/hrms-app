package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/models"
	"app/tests"
)

func TestEmployeeCRUDLifecycleAndProfile(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	client.Seed("database")
	admin, _ := model.Query[models.User]().WhereEq("email", "admin@hrms.test").First(ctx)
	empUser, _ := model.Query[models.User]().WhereEq("email", "employee@hrms.test").First(ctx)

	dept := models.Department{Code: "HR", Name: "Human Resources", IsActive: true}
	if err := model.Create(ctx, &dept); err != nil {
		t.Fatal(err)
	}
	pos := models.Position{Code: "SPEC", Name: "Specialist", Level: 2, DepartmentID: &dept.ID, IsActive: true}
	if err := model.Create(ctx, &pos); err != nil {
		t.Fatal(err)
	}

	// Employee cannot access /employees management.
	client.ActingAs(&empUser).Get("/employees").AssertForbidden()

	// Admin creates employee linked to empUser.
	client.ActingAs(&admin).PostJSON("/employees", map[string]any{
		"employee_number":   "EMP-001",
		"user_id":           empUser.ID,
		"first_name":        "Siti",
		"last_name":         "Rahma",
		"email":             "siti@hrms.test",
		"department_id":     dept.ID,
		"position_id":       pos.ID,
		"employment_status": models.EmploymentStatusProbation,
		"basic_salary":      8000000,
		"is_active":         true,
	}).AssertRedirect("/employees/1")

	emp, err := model.Query[models.Employee]().WhereEq("employee_number", "EMP-001").First(ctx)
	if err != nil {
		t.Fatal(err)
	}

	// Filter & statistics.
	client.ActingAs(&admin).Get("/employees?tab=probation").
		AssertOK().
		AssertInertia("Employees/Index").
		AssertProp("employees.total", 1)

	client.ActingAs(&admin).GetJSON("/employees/statistics").
		AssertOK().
		AssertJSON(map[string]any{"total": 1, "active": 1, "probation": 1, "contract": 0})

	// Add family member.
	client.ActingAs(&admin).PostJSON(fmt.Sprintf("/employees/%d/families", emp.ID), map[string]any{
		"name": "Budi", "relationship": "spouse", "is_dependent": true,
	}).AssertRedirect(fmt.Sprintf("/employees/%d", emp.ID))
	client.AssertDatabaseHas("employee_families", db.Values{"employee_id": emp.ID, "name": "Budi"})

	// Upload, download, and delete employee document via multipart *web.Upload.
	pdfBytes := []byte("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n")
	client.ActingAs(&admin).Upload(
		fmt.Sprintf("/employees/%d/documents", emp.ID),
		url.Values{"document_type": {"ktp"}, "document_number": {"3273010101900001"}},
		webtest.File{Field: "file", Name: "ktp.pdf", Content: pdfBytes},
	).AssertRedirect(fmt.Sprintf("/employees/%d", emp.ID))

	doc, err := model.Query[models.EmployeeDocument]().WhereEq("employee_id", emp.ID).First(ctx)
	if err != nil {
		t.Fatalf("expected uploaded employee document: %v", err)
	}
	client.ActingAs(&admin).Get(fmt.Sprintf("/employees/%d/documents/%d", emp.ID, doc.ID)).AssertOK()
	client.ActingAs(&admin).Get(fmt.Sprintf("/employees/%d/documents/%d/download", emp.ID, doc.ID)).AssertOK()
	client.Get(fmt.Sprintf("/employees/%d/documents/%d/download", emp.ID, doc.ID)).AssertRedirect("/login")
	client.ActingAs(&admin).Delete(fmt.Sprintf("/employees/%d/documents/%d", emp.ID, doc.ID)).
		AssertRedirect(fmt.Sprintf("/employees/%d", emp.ID))

	// Self-service profile & change request ignores disallowed field basic_salary.
	client.ActingAs(&empUser).Get("/profile").AssertOK().AssertInertia("Profile/Index")
	client.ActingAs(&empUser).PostJSON("/profile/change-requests", map[string]any{
		"field_changes": map[string]any{
			"mobile":       "08123456789",
			"basic_salary": 99999999,
		},
		"reason": "Ganti nomor HP",
	}).AssertRedirect("/profile")

	pcr, err := model.Query[models.ProfileChangeRequest]().WhereEq("employee_id", emp.ID).First(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if _, leaked := pcr.FieldChanges.V["basic_salary"]; leaked {
		t.Fatalf("expected basic_salary stripped from self-service request, got %v", pcr.FieldChanges.V)
	}

	// Promote -> Resign lifecycle + audit log.
	client.ActingAs(&admin).PostJSON(fmt.Sprintf("/employees/%d/promote", emp.ID), map[string]any{
		"effective_date": "2026-12-26",
	}).AssertRedirect(fmt.Sprintf("/employees/%d", emp.ID))
	client.Refresh(&emp)
	if emp.EmploymentStatus != models.EmploymentStatusActive || emp.PermanentDate == nil {
		t.Fatalf("expected promoted employee, got status=%s permanent_date=%v", emp.EmploymentStatus, emp.PermanentDate)
	}

	client.ActingAs(&admin).PostJSON(fmt.Sprintf("/employees/%d/resign", emp.ID), map[string]any{
		"effective_date": "2026-12-31",
	}).AssertRedirect(fmt.Sprintf("/employees/%d", emp.ID))
	client.Refresh(&emp)
	if emp.EmploymentStatus != models.EmploymentStatusResigned || emp.IsActive {
		t.Fatalf("expected resigned inactive employee, got status=%s active=%v", emp.EmploymentStatus, emp.IsActive)
	}

	client.AssertDatabaseHas("activity_logs", db.Values{"event": "promoted", "subject_type": "employee", "subject_id": emp.ID})
	client.AssertDatabaseHas("activity_logs", db.Values{"event": "resigned", "subject_type": "employee", "subject_id": emp.ID})

	// Master department & position still referenced by employee cannot be deleted.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/departments/%d", dept.ID)).AssertInvalid("department")
	client.ActingAs(&admin).Delete(fmt.Sprintf("/positions/%d", pos.ID)).AssertInvalid("position")

	// Soft-delete employee: row kept with deleted_at, hidden from index/stats/show, child records preserved.
	client.ActingAs(&admin).Delete(fmt.Sprintf("/employees/%d", emp.ID)).AssertRedirect("/employees")
	client.Refresh(&emp)
	if emp.DeletedAt == nil || emp.IsActive {
		t.Fatalf("expected employee soft-deleted, got deleted_at=%v is_active=%v", emp.DeletedAt, emp.IsActive)
	}
	client.AssertDatabaseHas("employee_families", db.Values{"employee_id": emp.ID, "name": "Budi"})
	client.ActingAs(&admin).Get(fmt.Sprintf("/employees/%d", emp.ID)).AssertNotFound()
	client.ActingAs(&admin).GetJSON("/employees/statistics").
		AssertOK().
		AssertJSON(map[string]any{"total": 0, "active": 0, "probation": 0, "contract": 0})
}
