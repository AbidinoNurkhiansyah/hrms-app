package auth

import (
	"errors"
	"log/slog"
	"strings"
	"time"

	laravelauth "go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/rate"
	"go.laravel.com/str"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

const (
	maxFailedAttempts = 5
	lockDuration      = 15 * time.Minute
)

type LoginForm struct {
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

func (f *LoginForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required),
	)
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Auth/Login", inertia.Props{}).
		WithHeader("Cache-Control", "no-store")
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[LoginForm]()
	if err != nil {
		return web.Fail(err)
	}

	limit := rate.PerMinute(maxFailedAttempts)
	throttleKey := "login:" + strings.ToLower(str.ASCII(strings.TrimSpace(form.Email))) + "|" + r.IPNetwork()
	if _, err := rate.Attempt(r, throttleKey, limit); err != nil {
		if tooMany, ok := errors.AsType[*rate.TooManyAttemptsError](err); ok {
			return web.Fail(tooMany.On(
				"email",
				"Terlalu banyak percobaan login. Coba lagi dalam :seconds detik.",
			))
		}

		return web.Fail(err)
	}

	now := date.Now(r)

	account, findErr := model.Query[models.User]().WhereEq("email", form.Email).First(r)
	if findErr == nil {
		if account.DeletedAt != nil {
			return web.Invalid("email", "Email atau password tidak sesuai.")
		}
		if !account.IsActive {
			return web.Invalid("email", "Akun Anda tidak aktif. Hubungi administrator.")
		}
		if account.IsLocked(now) {
			return web.Invalid("email", "Akun terkunci sementara karena terlalu banyak percobaan gagal. Coba lagi nanti.")
		}
	}

	user, err := laravelauth.Validate[models.User](r, form.Email, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	if user == nil {
		if findErr == nil {
			account.FailedLoginAttempts++
			if account.FailedLoginAttempts >= maxFailedAttempts {
				until := now.Add(lockDuration)
				account.LockedUntil = &until
			}
			_ = model.Save(r, &account)
			if auditErr := actions.RecordAudit(r, "login_failed", "user", &account.ID, nil, map[string]any{
				"email":           account.Email,
				"failed_attempts": account.FailedLoginAttempts,
				"locked":          account.LockedUntil != nil,
			}); auditErr != nil {
				slog.ErrorContext(r, "failed to record login_failed audit log", "error", auditErr)
			}
		}

		return web.Invalid("email", "Email atau password tidak sesuai.")
	}

	ip := r.IP()
	user.FailedLoginAttempts = 0
	user.LockedUntil = nil
	user.LastLoginAt = &now
	user.LastLoginIP = &ip
	if err := model.Save(r, user); err != nil {
		return web.Fail(err)
	}

	if err := laravelauth.Login(r, user, form.Remember); err != nil {
		return web.Fail(err)
	}

	_ = rate.Clear(r, throttleKey)
	inertia.ClearHistory(r)

	if user.MustChangePassword {
		return web.RedirectRoute("password.change")
	}

	return web.RedirectRoute("dashboard")
}

func Destroy(r *web.Request) *web.Response {
	if err := laravelauth.Logout(r); err != nil {
		return web.Fail(err)
	}

	inertia.ClearHistory(r)

	return web.RedirectRoute("login")
}
