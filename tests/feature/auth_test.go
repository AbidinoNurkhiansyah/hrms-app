package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestAuthRedirectsAndLoginFlow(t *testing.T) {
	client := tests.New(t)
	ctx := client.Context()

	client.Get("/").AssertRedirect("/login")
	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/login").AssertOK().AssertInertia("Auth/Login")

	hashed, err := hash.Make(ctx, "secret123")
	if err != nil {
		t.Fatal(err)
	}

	user := models.User{
		Name:     "Admin Test",
		Email:    "admin@example.com",
		Password: hashed,
		IsActive: true,
	}
	if err := model.Create(ctx, &user); err != nil {
		t.Fatal(err)
	}

	role := models.Role{Name: models.RoleAdmin}
	if err := model.Create(ctx, &role); err != nil {
		t.Fatal(err)
	}

	if _, err := model.AttachMissing(ctx, &user, role); err != nil {
		t.Fatal(err)
	}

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
		AssertInertia("Dashboard").
		AssertProp("isManagement", true)

	client.Post("/logout", nil).AssertRedirect("/login")
	client.Get("/dashboard").AssertRedirect("/login")
}
