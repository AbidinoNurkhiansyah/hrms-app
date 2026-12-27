package employmenttypes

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

type EmploymentTypeForm struct {
	Code                   string  `json:"code"`
	Name                   string  `json:"name"`
	Description            *string `json:"description"`
	IsPermanent            bool    `json:"is_permanent"`
	IncludeInPayroll       bool    `json:"include_in_payroll"`
	ContractDurationMonths *int64  `json:"contract_duration_months"`
	IsActive               bool    `json:"is_active"`
}

func rules(f *EmploymentTypeForm, ignore *models.EmploymentType) []validation.FieldRules {
	codeRule := model.Unique[models.EmploymentType]()
	if ignore != nil {
		codeRule = codeRule.Ignore(*ignore)
	}

	return []validation.FieldRules{
		rule.Field(&f.Code, rule.Required, rule.Max(20), codeRule),
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Description, rule.Max(500)),
	}
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsView)); err != nil {
		return web.Fail(err)
	}

	types, err := models.Active[models.EmploymentType]().OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("EmploymentTypes/Index", inertia.Props{
		"employmentTypes": types,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsManage)); err != nil {
		return web.Fail(err)
	}

	var form EmploymentTypeForm
	if err := r.ValidateInto(&form, rules(&form, nil)...); err != nil {
		return web.Fail(err)
	}

	et := models.EmploymentType{
		Code:                   form.Code,
		Name:                   form.Name,
		Description:            form.Description,
		IsPermanent:            form.IsPermanent,
		IncludeInPayroll:       form.IncludeInPayroll,
		ContractDurationMonths: form.ContractDurationMonths,
		IsActive:               form.IsActive,
	}
	if err := model.Create(r, &et); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "employment_type", &et.ID, nil, map[string]any{
		"code": et.Code, "name": et.Name, "include_in_payroll": et.IncludeInPayroll,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tipe kepegawaian berhasil ditambahkan.")

	return web.RedirectRoute("employment-types.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsManage)); err != nil {
		return web.Fail(err)
	}

	et, err := models.ActiveFromRoute[models.EmploymentType](r)
	if err != nil {
		return web.Fail(err)
	}

	var form EmploymentTypeForm
	if err := r.ValidateInto(&form, rules(&form, &et)...); err != nil {
		return web.Fail(err)
	}

	oldValues := map[string]any{
		"code": et.Code, "name": et.Name, "include_in_payroll": et.IncludeInPayroll,
	}

	et.Code = form.Code
	et.Name = form.Name
	et.Description = form.Description
	et.IsPermanent = form.IsPermanent
	et.IncludeInPayroll = form.IncludeInPayroll
	et.ContractDurationMonths = form.ContractDurationMonths
	et.IsActive = form.IsActive
	if err := model.Save(r, &et); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "updated", "employment_type", &et.ID, oldValues, map[string]any{
		"code": et.Code, "name": et.Name, "include_in_payroll": et.IncludeInPayroll,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tipe kepegawaian berhasil diperbarui.")

	return web.RedirectRoute("employment-types.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermDepartmentsManage)); err != nil {
		return web.Fail(err)
	}

	et, err := models.ActiveFromRoute[models.EmploymentType](r)
	if err != nil {
		return web.Fail(err)
	}

	inUse, err := models.Active[models.Employee]().WhereEq("employment_type_id", et.ID).Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if inUse {
		return web.Invalid("employment_type", "Tipe kepegawaian tidak dapat dihapus karena masih digunakan oleh pegawai.")
	}

	now := date.Now(r)
	et.DeletedAt = &now
	et.IsActive = false
	if err := model.Save(r, &et); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "employment_type", &et.ID, map[string]any{
		"code": et.Code, "name": et.Name,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Tipe kepegawaian berhasil dihapus.")

	return web.RedirectRoute("employment-types.index")
}
