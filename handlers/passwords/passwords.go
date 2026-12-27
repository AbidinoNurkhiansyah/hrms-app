package passwords

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type UpdatePassword struct {
	CurrentPassword string `json:"current_password"`
	Password        string `json:"password"`
}

func (f *UpdatePassword) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.CurrentPassword, rule.Required, auth.CurrentPassword),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func Edit(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	if !user.MustChangePassword {
		return web.RedirectRoute("dashboard")
	}

	return inertia.Render("Auth/ChangePassword", inertia.Props{
		"mustChangePassword": true,
	}).WithHeader("Cache-Control", "no-store")
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[UpdatePassword]()
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.UpdatePassword(r, form.Password); err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	if err := model.Refresh(r, user); err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	user.MustChangePassword = false
	user.PasswordChangedAt = &now
	if err := model.Save(r, user); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "password_changed", "user", &user.ID, nil, map[string]any{
		"email": user.Email,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.ClearHistory(r)
	inertia.Flash(r, "toast", "Password berhasil diperbarui.")

	return web.RedirectRoute("dashboard")
}
