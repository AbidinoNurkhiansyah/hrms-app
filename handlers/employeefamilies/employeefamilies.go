package employeefamilies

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

type FamilyForm struct {
	Name         string  `json:"name"`
	Relationship string  `json:"relationship"`
	Gender       *string `json:"gender"`
	DateOfBirth  *string `json:"date_of_birth"`
	NationalID   *string `json:"national_id"`
	IsDependent  bool    `json:"is_dependent"`
}

func (f *FamilyForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Relationship, rule.Required, rule.Max(50)),
		rule.Field(&f.Gender, rule.Max(10)),
		rule.Field(&f.NationalID, rule.Max(30)),
	)
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[FamilyForm]()
	if err != nil {
		return web.Fail(err)
	}

	var dob *date.Date
	if form.DateOfBirth != nil && *form.DateOfBirth != "" {
		parsed, err := date.Parse(*form.DateOfBirth)
		if err != nil {
			return web.Invalid("date_of_birth", "Format tanggal tidak valid (YYYY-MM-DD).")
		}
		dob = &parsed
	}

	member := models.EmployeeFamily{
		EmployeeID:   emp.ID,
		Name:         form.Name,
		Relationship: form.Relationship,
		Gender:       form.Gender,
		DateOfBirth:  dob,
		NationalID:   form.NationalID,
		IsDependent:  form.IsDependent,
	}
	if err := model.Create(r, &member); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "employee_family", &member.ID, nil, map[string]any{
		"employee_id": emp.ID, "name": member.Name, "relationship": member.Relationship,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data keluarga berhasil ditambahkan.")

	return web.RedirectRoute("employees.show", &emp)
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	member, err := model.Query[models.EmployeeFamily]().
		WhereEq("id", r.PathValue("family")).
		WhereEq("employee_id", emp.ID).
		First(r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[FamilyForm]()
	if err != nil {
		return web.Fail(err)
	}

	var dob *date.Date
	if form.DateOfBirth != nil && *form.DateOfBirth != "" {
		parsed, err := date.Parse(*form.DateOfBirth)
		if err != nil {
			return web.Invalid("date_of_birth", "Format tanggal tidak valid (YYYY-MM-DD).")
		}
		dob = &parsed
	}

	member.Name = form.Name
	member.Relationship = form.Relationship
	member.Gender = form.Gender
	member.DateOfBirth = dob
	member.NationalID = form.NationalID
	member.IsDependent = form.IsDependent
	if err := model.Save(r, &member); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data keluarga berhasil diperbarui.")

	return web.RedirectRoute("employees.show", &emp)
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	member, err := model.Query[models.EmployeeFamily]().
		WhereEq("id", r.PathValue("family")).
		WhereEq("employee_id", emp.ID).
		First(r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &member); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data keluarga berhasil dihapus.")

	return web.RedirectRoute("employees.show", &emp)
}
