package passwordresets

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ForgotPassword struct {
	Email string `json:"email" transform:"lowercase"`
}

func (f *ForgotPassword) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
	)
}

type ResetPasswordForm struct {
	Token    string `json:"token"`
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *ResetPasswordForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Token, rule.Required),
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Auth/ForgotPassword", inertia.Props{})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[ForgotPassword]()
	if err != nil {
		return web.Fail(err)
	}

	exists, err := models.Active[models.User]().WhereEq("email", form.Email).Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if exists {
		if err := auth.SendResetLink[models.User](r, form.Email); err != nil {
			return web.Fail(err)
		}
	}

	inertia.Flash(r, "status", "Jika email terdaftar, tautan reset password telah dikirim.")

	return web.Back()
}

func Edit(r *web.Request) *web.Response {
	token := r.PathValue("token")
	email := r.URL.Query().Get("email")

	user, err := auth.ValidateResetToken[models.User](r, email, token)
	if err != nil {
		return web.Fail(err)
	}
	if user != nil && user.DeletedAt != nil {
		user = nil
	}

	return inertia.Render("Auth/ResetPassword", inertia.Props{
		"token": token,
		"email": email,
		"valid": user != nil,
	}).WithHeader("Cache-Control", "no-store")
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[ResetPasswordForm]()
	if err != nil {
		return web.Fail(err)
	}

	exists, err := models.Active[models.User]().WhereEq("email", form.Email).Exists(r)
	if err != nil {
		return web.Fail(err)
	}
	if !exists {
		return web.Invalid("email", "Tautan reset password tidak valid atau sudah kedaluwarsa.")
	}

	user, err := auth.ResetPassword[models.User](r, form.Email, form.Token, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	user.MustChangePassword = false
	user.PasswordChangedAt = &now
	user.FailedLoginAttempts = 0
	user.LockedUntil = nil
	if err := model.Save(r, user); err != nil {
		return web.Fail(err)
	}

	inertia.ClearHistory(r)
	inertia.Flash(r, "status", "Password berhasil direset. Silakan masuk dengan password baru.")

	return web.RedirectRoute("login")
}
