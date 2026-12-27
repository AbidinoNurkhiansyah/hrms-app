package auth

import (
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

type NoStore struct{}

func (NoStore) Handle(r *web.Request, next web.Next) *web.Response {
	res := next(r)
	if res.Header.Get("Cache-Control") == "" {
		res.Header.Set("Cache-Control", "no-store")
	}

	return res
}
