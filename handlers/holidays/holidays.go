package holidays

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

type HolidayForm struct {
	Date        string  `json:"date"`
	Name        string  `json:"name"`
	Type        string  `json:"type"`
	IsRecurring bool    `json:"is_recurring"`
	Description *string `json:"description"`
}

var holidayTypes = []string{
	models.HolidayNational,
	models.HolidayCompany,
	models.HolidayCollectiveLeave,
}

func (f *HolidayForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Date, rule.Required, rule.Date),
		rule.Field(&f.Name, rule.Required, rule.Max(150)),
		rule.Field(&f.Type, rule.Required, rule.In(holidayTypes...)),
		rule.Field(&f.Description, rule.Max(500)),
	)
}

func holidaySnapshot(h models.Holiday) map[string]any {
	return map[string]any{
		"date":         h.Date.String(),
		"name":         h.Name,
		"type":         h.Type,
		"is_recurring": h.IsRecurring,
		"description":  h.Description,
	}
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermHolidaysManage)); err != nil {
		return web.Fail(err)
	}

	holidays, err := model.Query[models.Holiday]().OrderByDesc("date").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Holidays/Index", inertia.Props{
		"holidays": holidays,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermHolidaysManage)); err != nil {
		return web.Fail(err)
	}

	var form HolidayForm
	if err := r.ValidateInto(&form,
		rule.Field(&form.Date, rule.Required, rule.Date, model.Unique[models.Holiday]()),
		rule.Field(&form.Name, rule.Required, rule.Max(150)),
		rule.Field(&form.Type, rule.Required, rule.In(holidayTypes...)),
		rule.Field(&form.Description, rule.Max(500)),
	); err != nil {
		return web.Fail(err)
	}

	parsedDate, err := date.Parse(form.Date)
	if err != nil {
		return web.Invalid("date", "Format tanggal tidak valid (YYYY-MM-DD).")
	}

	holiday := models.Holiday{
		Date:        parsedDate,
		Name:        form.Name,
		Type:        form.Type,
		IsRecurring: form.IsRecurring,
		Description: form.Description,
	}
	if err := model.Create(r, &holiday); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "holiday", &holiday.ID, nil, holidaySnapshot(holiday)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Hari libur berhasil ditambahkan.")

	return web.RedirectRoute("holidays.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermHolidaysManage)); err != nil {
		return web.Fail(err)
	}

	holiday, err := model.FromRoute[models.Holiday](r)
	if err != nil {
		return web.Fail(err)
	}

	var form HolidayForm
	if err := r.ValidateInto(&form,
		rule.Field(&form.Date, rule.Required, rule.Date, model.Unique[models.Holiday]().Ignore(holiday)),
		rule.Field(&form.Name, rule.Required, rule.Max(150)),
		rule.Field(&form.Type, rule.Required, rule.In(holidayTypes...)),
		rule.Field(&form.Description, rule.Max(500)),
	); err != nil {
		return web.Fail(err)
	}

	parsedDate, err := date.Parse(form.Date)
	if err != nil {
		return web.Invalid("date", "Format tanggal tidak valid (YYYY-MM-DD).")
	}

	oldValues := holidaySnapshot(holiday)

	holiday.Date = parsedDate
	holiday.Name = form.Name
	holiday.Type = form.Type
	holiday.IsRecurring = form.IsRecurring
	holiday.Description = form.Description
	if err := model.Save(r, &holiday); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "updated", "holiday", &holiday.ID, oldValues, holidaySnapshot(holiday)); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Hari libur berhasil diperbarui.")

	return web.RedirectRoute("holidays.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermHolidaysManage)); err != nil {
		return web.Fail(err)
	}

	holiday, err := model.FromRoute[models.Holiday](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &holiday); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "holiday", &holiday.ID, holidaySnapshot(holiday), nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Hari libur berhasil dihapus.")

	return web.RedirectRoute("holidays.index")
}
