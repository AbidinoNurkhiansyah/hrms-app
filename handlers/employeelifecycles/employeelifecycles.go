package employeelifecycles

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type LifecycleForm struct {
	EffectiveDate *string `json:"effective_date"`
}

func resolveDate(r *web.Request) (date.Date, error) {
	form, err := r.Bind[LifecycleForm]()
	if err == nil && form.EffectiveDate != nil && *form.EffectiveDate != "" {
		return date.Parse(*form.EffectiveDate)
	}

	return date.Today(r), nil
}

func Promote(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesManage)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	effectiveDate, err := resolveDate(r)
	if err != nil {
		return web.Invalid("effective_date", "Format tanggal tidak valid (YYYY-MM-DD).")
	}

	oldValues := map[string]any{
		"employment_status": emp.EmploymentStatus,
		"permanent_date":    emp.PermanentDate,
		"contract_end_date": emp.ContractEndDate,
	}

	emp.EmploymentStatus = models.EmploymentStatusActive
	emp.PermanentDate = &effectiveDate
	emp.ContractEndDate = nil
	emp.IsActive = true
	if err := model.Save(r, &emp); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "promoted", "employee", &emp.ID, oldValues, map[string]any{
		"employment_status": emp.EmploymentStatus,
		"permanent_date":    effectiveDate.String(),
		"contract_end_date": nil,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pegawai berhasil dipromosikan menjadi tetap.")

	return web.RedirectRoute("employees.show", &emp)
}

func Resign(r *web.Request) *web.Response {
	return deactivate(r, models.EmploymentStatusResigned, "resigned", "Status pegawai diubah menjadi resign.")
}

func Terminate(r *web.Request) *web.Response {
	return deactivate(r, models.EmploymentStatusTerminated, "terminated", "Pegawai berhasil diberhentikan.")
}

func deactivate(r *web.Request, status string, event string, message string) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesManage)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	effectiveDate, err := resolveDate(r)
	if err != nil {
		return web.Invalid("effective_date", "Format tanggal tidak valid (YYYY-MM-DD).")
	}

	oldValues := map[string]any{
		"employment_status": emp.EmploymentStatus,
		"resignation_date":  emp.ResignationDate,
		"is_active":         emp.IsActive,
	}

	emp.EmploymentStatus = status
	emp.ResignationDate = &effectiveDate
	emp.IsActive = false
	if err := model.Save(r, &emp); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, event, "employee", &emp.ID, oldValues, map[string]any{
		"employment_status": emp.EmploymentStatus,
		"resignation_date":  effectiveDate.String(),
		"is_active":         false,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", message)

	return web.RedirectRoute("employees.show", &emp)
}
