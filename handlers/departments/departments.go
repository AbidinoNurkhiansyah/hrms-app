package departments

import (
	"context"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type DepartmentForm struct {
	Code        string  `json:"code"`
	Name        string  `json:"name"`
	Type        *string `json:"type"`
	Description *string `json:"description"`
	ParentID    *int64  `json:"parent_id"`
	IsActive    bool    `json:"is_active"`
}

func rules(f *DepartmentForm, ignore *models.Department) []validation.FieldRules {
	codeRule := model.Unique[models.Department]()
	if ignore != nil {
		codeRule = codeRule.Ignore(*ignore)
	}

	return []validation.FieldRules{
		rule.Field(&f.Code, rule.Required, rule.Max(20), codeRule),
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Type, rule.Max(30)),
		rule.Field(&f.Description, rule.Max(500)),
		rule.Field(&f.ParentID, rule.When(f.ParentID != nil, models.ActiveExists[models.Department]())),
	}
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsView)); err != nil {
		return web.Fail(err)
	}

	items, err := models.Active[models.Department]().With("parent").OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Departments/Index", inertia.Props{
		"departments": items,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsManage)); err != nil {
		return web.Fail(err)
	}

	var form DepartmentForm
	if err := r.ValidateInto(&form, rules(&form, nil)...); err != nil {
		return web.Fail(err)
	}

	dept := models.Department{
		Code:        form.Code,
		Name:        form.Name,
		Type:        form.Type,
		Description: form.Description,
		ParentID:    form.ParentID,
		IsActive:    form.IsActive,
	}
	if err := model.Create(r, &dept); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "department", &dept.ID, nil, map[string]any{
		"code": dept.Code, "name": dept.Name, "parent_id": dept.ParentID, "is_active": dept.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Departemen berhasil ditambahkan.")

	return web.RedirectRoute("departments.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsManage)); err != nil {
		return web.Fail(err)
	}

	dept, err := models.ActiveFromRoute[models.Department](r)
	if err != nil {
		return web.Fail(err)
	}

	var form DepartmentForm
	if err := r.ValidateInto(&form, rules(&form, &dept)...); err != nil {
		return web.Fail(err)
	}

	if form.ParentID != nil {
		if *form.ParentID == dept.ID {
			return web.Invalid("parent_id", "Departemen tidak boleh menjadi induk dirinya sendiri.")
		}
		cycle, err := createsCycle(r, dept.ID, *form.ParentID)
		if err != nil {
			return web.Fail(err)
		}
		if cycle {
			return web.Invalid("parent_id", "Relasi parent tidak boleh membentuk siklus.")
		}
	}

	oldValues := map[string]any{
		"code": dept.Code, "name": dept.Name, "parent_id": dept.ParentID, "is_active": dept.IsActive,
	}

	dept.Code = form.Code
	dept.Name = form.Name
	dept.Type = form.Type
	dept.Description = form.Description
	dept.ParentID = form.ParentID
	dept.IsActive = form.IsActive
	if err := model.Save(r, &dept); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "updated", "department", &dept.ID, oldValues, map[string]any{
		"code": dept.Code, "name": dept.Name, "parent_id": dept.ParentID, "is_active": dept.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Departemen berhasil diperbarui.")

	return web.RedirectRoute("departments.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsManage)); err != nil {
		return web.Fail(err)
	}

	dept, err := models.ActiveFromRoute[models.Department](r)
	if err != nil {
		return web.Fail(err)
	}

	inUseByEmp, err := models.Active[models.Employee]().WhereEq("department_id", dept.ID).Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if inUseByEmp {
		return web.Invalid("department", "Departemen tidak dapat dihapus karena masih digunakan oleh pegawai.")
	}

	hasChildren, err := models.Active[models.Department]().WhereEq("parent_id", dept.ID).Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if hasChildren {
		return web.Invalid("department", "Departemen tidak dapat dihapus karena masih memiliki sub-departemen.")
	}

	now := date.Now(r)
	dept.DeletedAt = &now
	dept.IsActive = false
	if err := model.Save(r, &dept); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "department", &dept.ID, map[string]any{
		"code": dept.Code, "name": dept.Name,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Departemen berhasil dihapus.")

	return web.RedirectRoute("departments.index")
}

func createsCycle(ctx context.Context, selfID int64, candidateParentID int64) (bool, error) {
	current := &candidateParentID
	for range 32 {
		if current == nil {
			return false, nil
		}
		if *current == selfID {
			return true, nil
		}
		parent, err := models.Active[models.Department]().WhereEq("id", *current).First(ctx)
		if err != nil {
			return false, nil
		}
		current = parent.ParentID
	}

	return true, nil
}
