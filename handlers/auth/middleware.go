package auth

import (
	laravelauth "go.laravel.com/auth"
	"go.laravel.com/web"

	"app/models"
)

type EnsurePasswordChanged struct{}

func (EnsurePasswordChanged) Handle(r *web.Request, next web.Next) *web.Response {
	if user := models.CurrentUser(r); user != nil && user.MustChangePassword {
		return web.RedirectRoute("password.change")
	}

	return next(r)
}

type RequirePermission struct {
	Permission string
}

func (m RequirePermission) Handle(r *web.Request, next web.Next) *web.Response {
	if err := laravelauth.Authorize(r, models.RequirePermission(m.Permission)); err != nil {
		return web.Fail(err)
	}

	return next(r)
}
