package positions

import (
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

type PositionForm struct {
	Code         string  `json:"code"`
	Name         string  `json:"name"`
	Description  *string `json:"description"`
	Level        int64   `json:"level"`
	MinSalary    *int64  `json:"min_salary"`
	MaxSalary    *int64  `json:"max_salary"`
	DepartmentID *int64  `json:"department_id"`
	IsActive     bool    `json:"is_active"`
}

func rules(f *PositionForm, ignore *models.Position) []validation.FieldRules {
	codeRule := model.Unique[models.Position]()
	if ignore != nil {
		codeRule = codeRule.Ignore(*ignore)
	}

	return []validation.FieldRules{
		rule.Field(&f.Code, rule.Required, rule.Max(20), codeRule),
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Description, rule.Max(500)),
		rule.Field(&f.Level, rule.Min(1)),
		rule.Field(&f.DepartmentID, rule.When(f.DepartmentID != nil, models.ActiveExists[models.Department]())),
	}
}

func validateSalaryRange(minSalary, maxSalary *int64) *web.Response {
	if minSalary != nil && maxSalary != nil && *minSalary > *maxSalary {
		return web.Invalid("min_salary", "Gaji minimum tidak boleh lebih besar dari gaji maksimum.")
	}

	return nil
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermPositionsView)); err != nil {
		return web.Fail(err)
	}

	positions, err := models.Active[models.Position]().With("department").OrderBy("level").OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	departments, err := models.Active[models.Department]().WhereEq("is_active", true).OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Positions/Index", inertia.Props{
		"positions":   positions,
		"departments": departments,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermPositionsManage)); err != nil {
		return web.Fail(err)
	}

	var form PositionForm
	if err := r.ValidateInto(&form, rules(&form, nil)...); err != nil {
		return web.Fail(err)
	}
	if resp := validateSalaryRange(form.MinSalary, form.MaxSalary); resp != nil {
		return resp
	}

	pos := models.Position{
		Code:         form.Code,
		Name:         form.Name,
		Description:  form.Description,
		Level:        form.Level,
		MinSalary:    form.MinSalary,
		MaxSalary:    form.MaxSalary,
		DepartmentID: form.DepartmentID,
		IsActive:     form.IsActive,
	}
	if err := model.Create(r, &pos); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "position", &pos.ID, nil, map[string]any{
		"code": pos.Code, "name": pos.Name, "level": pos.Level, "min_salary": pos.MinSalary, "max_salary": pos.MaxSalary,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Jabatan berhasil ditambahkan.")

	return web.RedirectRoute("positions.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermPositionsManage)); err != nil {
		return web.Fail(err)
	}

	pos, err := models.ActiveFromRoute[models.Position](r)
	if err != nil {
		return web.Fail(err)
	}

	var form PositionForm
	if err := r.ValidateInto(&form, rules(&form, &pos)...); err != nil {
		return web.Fail(err)
	}
	if resp := validateSalaryRange(form.MinSalary, form.MaxSalary); resp != nil {
		return resp
	}

	oldValues := map[string]any{
		"code": pos.Code, "name": pos.Name, "level": pos.Level, "min_salary": pos.MinSalary, "max_salary": pos.MaxSalary,
	}

	pos.Code = form.Code
	pos.Name = form.Name
	pos.Description = form.Description
	pos.Level = form.Level
	pos.MinSalary = form.MinSalary
	pos.MaxSalary = form.MaxSalary
	pos.DepartmentID = form.DepartmentID
	pos.IsActive = form.IsActive
	if err := model.Save(r, &pos); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "updated", "position", &pos.ID, oldValues, map[string]any{
		"code": pos.Code, "name": pos.Name, "level": pos.Level, "min_salary": pos.MinSalary, "max_salary": pos.MaxSalary,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Jabatan berhasil diperbarui.")

	return web.RedirectRoute("positions.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermPositionsManage)); err != nil {
		return web.Fail(err)
	}

	pos, err := models.ActiveFromRoute[models.Position](r)
	if err != nil {
		return web.Fail(err)
	}

	inUse, err := models.Active[models.Employee]().WhereEq("position_id", pos.ID).Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if inUse {
		return web.Invalid("position", "Jabatan tidak dapat dihapus karena masih digunakan oleh pegawai.")
	}

	now := date.Now(r)
	pos.DeletedAt = &now
	pos.IsActive = false
	if err := model.Save(r, &pos); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "position", &pos.ID, map[string]any{
		"code": pos.Code, "name": pos.Name,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Jabatan berhasil dihapus.")

	return web.RedirectRoute("positions.index")
}
