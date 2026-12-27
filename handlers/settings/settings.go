package settings

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type UpdateSettings struct {
	Group  string         `json:"group"`
	Values map[string]any `json:"values"`
}

func (f *UpdateSettings) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Group, rule.Required, rule.In("company", "payroll", "attendance", "security", "helpdesk")),
		rule.Field(&f.Values, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermSettingsManage)); err != nil {
		return web.Fail(err)
	}

	items, err := model.Query[models.Setting]().OrderBy("group").OrderBy("key").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Settings/Index", inertia.Props{
		"settings": items,
	})
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermSettingsManage)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateSettings]()
	if err != nil {
		return web.Fail(err)
	}

	actor := models.CurrentUser(r)
	actorID := actor.ID

	oldValues := make(map[string]any, len(form.Values))
	for key, val := range form.Values {
		existing, findErr := model.Query[models.Setting]().WhereEq("key", key).First(r)
		if findErr == nil {
			oldValues[key] = existing.Value.V
			existing.Group = form.Group
			existing.Value = db.NewJSON[any](val)
			existing.UpdatedByID = &actorID
			if err := model.Save(r, &existing); err != nil {
				return web.Fail(err)
			}
			continue
		}

		setting := models.Setting{
			Group:       form.Group,
			Key:         key,
			Value:       db.NewJSON[any](val),
			UpdatedByID: &actorID,
		}
		if err := model.Create(r, &setting); err != nil {
			return web.Fail(err)
		}
	}

	if err := actions.RecordAudit(r, "updated", "setting", nil, oldValues, form.Values); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Pengaturan berhasil disimpan.")

	return web.RedirectRoute("settings.index")
}
