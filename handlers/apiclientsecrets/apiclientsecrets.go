package apiclientsecrets

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermAPIClientsManage)); err != nil {
		return web.Fail(err)
	}

	client, err := model.FromRoute[models.APIClient](r)
	if err != nil {
		return web.Fail(err)
	}

	plainSecret, secretHash, err := models.GenerateAPIClientSecret()
	if err != nil {
		return web.Fail(err)
	}

	client.SecretHash = secretHash
	if err := model.Save(r, &client); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "secret_rotated", "api_client", &client.ID, nil, map[string]any{
		"name": client.Name, "client_id": client.ClientID,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Secret API client berhasil dirotasi.")
	inertia.Flash(r, "createdSecret", map[string]string{
		"name":      client.Name,
		"client_id": client.ClientID,
		"secret":    plainSecret,
	})

	return web.RedirectRoute("api-clients.index")
}
