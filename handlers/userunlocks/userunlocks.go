package userunlocks

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermUsersManage)); err != nil {
		return web.Fail(err)
	}

	user, err := models.ActiveFromRoute[models.User](r)
	if err != nil {
		return web.Fail(err)
	}

	user.FailedLoginAttempts = 0
	user.LockedUntil = nil
	if err := model.Save(r, &user); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "unlocked", "user", &user.ID, nil, map[string]any{
		"email": user.Email,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Akun berhasil dibuka kembali.")

	return web.RedirectRoute("users.index")
}
