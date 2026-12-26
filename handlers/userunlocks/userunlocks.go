package userunlocks

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermUsersManage)); err != nil {
		return web.Fail(err)
	}

	user, err := model.FromRoute[models.User](r)
	if err != nil {
		return web.Fail(err)
	}

	user.FailedLoginAttempts = 0
	user.LockedUntil = nil
	if err := model.Save(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Akun berhasil dibuka kembali.")

	return web.RedirectRoute("users.index")
}
