package apiclients

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type ClientForm struct {
	Name     string   `json:"name"`
	Scopes   []string `json:"scopes"`
	IsActive bool     `json:"is_active"`
}

func (f *ClientForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Scopes, rule.Max(20), rule.Each(rule.Required, rule.Max(64), rule.Distinct)),
	)
}

// scopeList keeps the persisted JSON column an array, never null.
func (f *ClientForm) scopeList() []string {
	if f.Scopes == nil {
		return []string{}
	}

	return f.Scopes
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermAPIClientsManage)); err != nil {
		return web.Fail(err)
	}

	clients, err := model.Query[models.APIClient]().OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("ApiClients/Index", inertia.Props{
		"clients": clients,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermAPIClientsManage)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ClientForm]()
	if err != nil {
		return web.Fail(err)
	}

	clientID, err := models.GenerateAPIClientID()
	if err != nil {
		return web.Fail(err)
	}

	plainSecret, secretHash, err := models.GenerateAPIClientSecret()
	if err != nil {
		return web.Fail(err)
	}

	createdByID := models.CurrentUser(r).ID

	client := models.APIClient{
		Name:        form.Name,
		ClientID:    clientID,
		SecretHash:  secretHash,
		Scopes:      form.scopeList(),
		CreatedByID: &createdByID,
		IsActive:    form.IsActive,
	}
	if err := model.Create(r, &client); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "created", "api_client", &client.ID, nil, map[string]any{
		"name": client.Name, "client_id": client.ClientID, "scopes": client.Scopes, "is_active": client.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "API client berhasil dibuat.")
	inertia.Flash(r, "createdSecret", map[string]string{
		"name":      client.Name,
		"client_id": client.ClientID,
		"secret":    plainSecret,
	})

	return web.RedirectRoute("api-clients.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermAPIClientsManage)); err != nil {
		return web.Fail(err)
	}

	client, err := model.FromRoute[models.APIClient](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ClientForm]()
	if err != nil {
		return web.Fail(err)
	}

	oldValues := map[string]any{"name": client.Name, "scopes": client.Scopes, "is_active": client.IsActive}
	client.Name = form.Name
	client.Scopes = form.scopeList()
	client.IsActive = form.IsActive
	if err := model.Save(r, &client); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "updated", "api_client", &client.ID, oldValues, map[string]any{
		"name": client.Name, "scopes": client.Scopes, "is_active": client.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "API client berhasil diperbarui.")

	return web.RedirectRoute("api-clients.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermAPIClientsManage)); err != nil {
		return web.Fail(err)
	}

	client, err := model.FromRoute[models.APIClient](r)
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &client); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "deleted", "api_client", &client.ID, map[string]any{
		"name": client.Name, "client_id": client.ClientID,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "API client berhasil dihapus.")

	return web.RedirectRoute("api-clients.index")
}
