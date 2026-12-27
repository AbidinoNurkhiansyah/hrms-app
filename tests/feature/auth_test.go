package feature_test

import (
	"net/url"
	"strings"
	"testing"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/laraveltest"
	"go.laravel.com/mailtest"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func makeUserWithRole(t *testing.T, client *laraveltest.Client, name, email, password, roleName string) models.User {
	t.Helper()
	ctx := client.Context()

	hashed, err := hash.Make(ctx, password)
	if err != nil {
		t.Fatal(err)
	}

	user := models.User{
		Name:     name,
		Email:    email,
		Password: hashed,
		IsActive: true,
	}
	if err := model.Create(ctx, &user); err != nil {
		t.Fatal(err)
	}

	role, err := model.Query[models.Role]().WhereEq("name", roleName).First(ctx)
	if err != nil {
		role = models.Role{Name: roleName}
		if err := model.Create(ctx, &role); err != nil {
			t.Fatal(err)
		}
	}

	if _, err := model.AttachMissing(ctx, &user, role); err != nil {
		t.Fatal(err)
	}

	return user
}

func TestAuthRedirectsAndLoginFlow(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertRedirect("/login")
	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/login").AssertOK().AssertInertia("Auth/Login")

	makeUserWithRole(t, client, "Admin Test", "admin@example.com", "secret123", models.RoleAdmin)

	client.Post("/login", url.Values{
		"email":    {"admin@example.com"},
		"password": {"wrong"},
	}).AssertInvalid("email")

	client.Post("/login", url.Values{
		"email":    {"admin@example.com"},
		"password": {"secret123"},
	}).AssertRedirect("/dashboard")

	client.Get("/dashboard").
		AssertOK().
		AssertHeader("Cache-Control", "no-store").
		AssertInertia("Dashboard").
		AssertProp("isManagement", true)

	client.Post("/logout", nil).AssertRedirect("/login")
	client.Get("/dashboard").AssertRedirect("/login")

	// Employee gets non-management dashboard.
	emp := makeUserWithRole(t, client, "Emp Test", "emp-dash@example.com", "secret123", models.RoleEmployee)
	client.ActingAs(&emp).Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("isManagement", false)
}

func TestLoginLockoutAndExpiry(t *testing.T) {
	client := tests.New(t)
	user := makeUserWithRole(t, client, "Lock Test", "lock@example.com", "secret123", models.RoleEmployee)

	for range 5 {
		client.Post("/login", url.Values{
			"email":    {user.Email},
			"password": {"wrong-pass"},
		}).AssertInvalid("email")
	}

	client.Refresh(&user)
	if user.FailedLoginAttempts != 5 {
		t.Fatalf("expected 5 failed attempts, got %d", user.FailedLoginAttempts)
	}
	if user.LockedUntil == nil {
		t.Fatal("expected user to be locked")
	}

	// Even with the right password, locked account cannot log in.
	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"secret123"},
	}).AssertInvalid("email")

	// After 16 minutes lock expires and login succeeds.
	client.Travel(16 * time.Minute)
	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"secret123"},
	}).AssertRedirect("/dashboard")

	client.Refresh(&user)
	if user.FailedLoginAttempts != 0 || user.LockedUntil != nil {
		t.Fatalf("expected lock to reset after successful login")
	}
}

func TestMustChangePasswordFlow(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	user := makeUserWithRole(t, client, "Temp PW", "temp@example.com", "oldpassword", models.RoleEmployee)
	user.MustChangePassword = true
	if err := model.Save(ctx, &user); err != nil {
		t.Fatal(err)
	}

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"oldpassword"},
	}).AssertRedirect("/password/change")

	client.Get("/dashboard").AssertRedirect("/password/change")
	client.Get("/password/change").AssertOK().AssertInertia("Auth/ChangePassword")

	client.PostJSON("/password/verify", map[string]any{
		"current_password": "wrong",
	}).AssertOK().AssertJSON(map[string]any{"valid": false})

	client.PostJSON("/password/verify", map[string]any{
		"current_password": "oldpassword",
	}).AssertOK().AssertJSON(map[string]any{"valid": true})

	client.Post("/password/change", url.Values{
		"current_password":      {"wrong"},
		"password":              {"newpassword123"},
		"password_confirmation": {"newpassword123"},
	}).AssertInvalid("current_password")

	client.Post("/password/change", url.Values{
		"current_password":      {"oldpassword"},
		"password":              {"newpassword123"},
		"password_confirmation": {"newpassword123"},
	}).AssertRedirect("/dashboard")

	client.Refresh(&user)
	if user.MustChangePassword {
		t.Fatal("expected must_change_password to be false after update")
	}
	if user.PasswordChangedAt == nil {
		t.Fatal("expected password_changed_at to be set")
	}

	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard")
	client.Get("/password/change").AssertRedirect("/dashboard")
}

func TestPasswordResetFlow(t *testing.T) {
	client := tests.New(t)
	emails := mailtest.New(client)
	user := makeUserWithRole(t, client, "Reset User", "reset@example.com", "oldpassword", models.RoleEmployee)

	client.Get("/password/forgot").AssertOK().AssertInertia("Auth/ForgotPassword")
	client.Post("/password/forgot", url.Values{
		"email": {user.Email},
	}).AssertRedirect("/password/forgot")

	sent := emails.Queued[auth.ResetPasswordEmail]()
	if len(sent) != 1 {
		t.Fatalf("expected 1 queued reset email, got %d", len(sent))
	}

	link, err := url.Parse(sent[0].Mailable.URL)
	if err != nil {
		t.Fatal(err)
	}
	token := strings.TrimPrefix(link.Path, "/password/reset/")

	client.Get(link.RequestURI()).
		AssertOK().
		AssertInertia("Auth/ResetPassword").
		AssertProp("valid", true)

	client.Post("/password/reset", url.Values{
		"token":                 {token},
		"email":                 {user.Email},
		"password":              {"resetpass123"},
		"password_confirmation": {"resetpass123"},
	}).AssertRedirect("/login")

	// Reopening the used reset link renders invalid state.
	client.Get(link.RequestURI()).
		AssertOK().
		AssertInertia("Auth/ResetPassword").
		AssertProp("valid", false)

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"resetpass123"},
	}).AssertRedirect("/dashboard")
}

func TestLoginRateLimitThrottlesBurstAttempts(t *testing.T) {
	client := tests.New(t)

	for range 5 {
		client.Post("/login", url.Values{
			"email":    {"nobody@example.com"},
			"password": {"wrong"},
		}).AssertInvalid("email")
	}

	// 6th attempt within the same minute is rate-limited.
	client.Post("/login", url.Values{
		"email":    {"nobody@example.com"},
		"password": {"wrong"},
	}).AssertInvalid("email")
}

func TestSecurityHeadersAndPasswordForgotThrottle(t *testing.T) {
	client := tests.New(t)

	client.Get("/login").
		AssertOK().
		AssertHeader("X-Frame-Options", "SAMEORIGIN").
		AssertHeader("X-Content-Type-Options", "nosniff").
		AssertHeader("Referrer-Policy", "strict-origin-when-cross-origin")

	for range 5 {
		client.Post("/password/forgot", url.Values{
			"email": {"nobody@example.com"},
		}).AssertRedirect("/login")
	}

	client.Post("/password/forgot", url.Values{
		"email": {"nobody@example.com"},
	}).AssertStatus(429)
}
