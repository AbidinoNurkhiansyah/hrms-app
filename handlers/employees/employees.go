package employees

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesView)); err != nil {
		return web.Fail(err)
	}

	filters, err := r.Query[IndexFilters]()
	if err != nil {
		return web.Fail(err)
	}

	today := date.Today(r)
	q := filters.apply(
		models.Active[models.Employee]().With("department", "position", "employment_type"),
		today,
	)

	user := models.CurrentUser(r)
	hasFullAccess, err := user.HasAnyRole(r, models.RoleAdmin, models.RoleHR, models.RoleFinance)
	if err != nil {
		return web.Fail(err)
	}
	if !hasFullAccess {
		selfEmp, findErr := models.Active[models.Employee]().WhereEq("user_id", user.ID).First(r)
		if findErr != nil {
			q = q.WhereEq("user_id", user.ID)
		} else {
			q = q.WhereGroup(func(g *model.Builder[models.Employee]) *model.Builder[models.Employee] {
				g = g.WhereEq("id", selfEmp.ID).OrWhereEq("manager_id", selfEmp.ID)
				if selfEmp.DepartmentID != nil {
					g = g.OrWhereEq("department_id", *selfEmp.DepartmentID)
				}
				return g
			})
		}
	}

	paged, err := q.OrderBy("first_name").OrderBy("id").Paginate(r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	departments, err := models.Active[models.Department]().OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	positions, err := models.Active[models.Position]().OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Employees/Index", inertia.Props{
		"employees":   paged.WithQueryString(),
		"departments": departments,
		"positions":   positions,
		"filters":     filters,
	})
}

func Statistics(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesView)); err != nil {
		return web.Fail(err)
	}

	total, err := models.Active[models.Employee]().Count(r)
	if err != nil {
		return web.Fail(err)
	}
	active, err := models.Active[models.Employee]().WhereEq("is_active", true).Count(r)
	if err != nil {
		return web.Fail(err)
	}
	probation, err := models.Active[models.Employee]().
		WhereEq("is_active", true).
		WhereEq("employment_status", models.EmploymentStatusProbation).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}
	contract, err := models.Active[models.Employee]().
		WhereEq("is_active", true).
		WhereEq("employment_status", models.EmploymentStatusContract).
		Count(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{
		"total":     total,
		"active":    active,
		"probation": probation,
		"contract":  contract,
	})
}

func Create(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesCreate)); err != nil {
		return web.Fail(err)
	}

	props, err := loadOptions(r)
	if err != nil {
		return web.Fail(err)
	}
	props["employee"] = nil

	return inertia.Render("Employees/Form", props)
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesCreate)); err != nil {
		return web.Fail(err)
	}

	var form EmployeeForm
	if err := r.ValidateInto(&form, validationRules(&form, nil)...); err != nil {
		return web.Fail(err)
	}

	var emp models.Employee
	if field, err := form.applyTo(&emp); err != nil {
		return web.Invalid(field, "Format tanggal tidak valid (YYYY-MM-DD).")
	}

	if err := model.Create(r, &emp); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "employee", &emp.ID, nil, map[string]any{
		"employee_number":   emp.EmployeeNumber,
		"name":              emp.FullName(),
		"department_id":     emp.DepartmentID,
		"position_id":       emp.PositionID,
		"employment_status": emp.EmploymentStatus,
		"basic_salary":      emp.BasicSalary,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data pegawai berhasil ditambahkan.")

	return web.RedirectRoute("employees.show", &emp)
}

func Show(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesView)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.Active[models.Employee]().
		With("department", "position", "employment_type", "manager", "user", "families", "documents").
		FromRoute(r)
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.CanViewEmployee(emp)); err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Employees/Show", inertia.Props{
		"employee": emp,
	})
}

func Edit(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	props, err := loadOptions(r)
	if err != nil {
		return web.Fail(err)
	}
	props["employee"] = emp

	return inertia.Render("Employees/Form", props)
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesEdit)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	var form EmployeeForm
	if err := r.ValidateInto(&form, validationRules(&form, &emp)...); err != nil {
		return web.Fail(err)
	}

	if form.ManagerID != nil && *form.ManagerID == emp.ID {
		return web.Invalid("manager_id", "Pegawai tidak boleh menjadi atasan dirinya sendiri.")
	}

	oldValues := map[string]any{
		"name":              emp.FullName(),
		"department_id":     emp.DepartmentID,
		"position_id":       emp.PositionID,
		"employment_status": emp.EmploymentStatus,
		"basic_salary":      emp.BasicSalary,
		"is_active":         emp.IsActive,
	}

	if field, err := form.applyTo(&emp); err != nil {
		return web.Invalid(field, "Format tanggal tidak valid (YYYY-MM-DD).")
	}

	if err := model.Save(r, &emp); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "updated", "employee", &emp.ID, oldValues, map[string]any{
		"name":              emp.FullName(),
		"department_id":     emp.DepartmentID,
		"position_id":       emp.PositionID,
		"employment_status": emp.EmploymentStatus,
		"basic_salary":      emp.BasicSalary,
		"is_active":         emp.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data pegawai berhasil diperbarui.")

	return web.RedirectRoute("employees.show", &emp)
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermEmployeesDelete)); err != nil {
		return web.Fail(err)
	}

	emp, err := models.ActiveFromRoute[models.Employee](r)
	if err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	emp.DeletedAt = &now
	emp.IsActive = false
	if err := model.Save(r, &emp); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "employee", &emp.ID, map[string]any{
		"employee_number": emp.EmployeeNumber,
		"name":            emp.FullName(),
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Data pegawai berhasil dihapus.")

	return web.RedirectRoute("employees.index")
}
