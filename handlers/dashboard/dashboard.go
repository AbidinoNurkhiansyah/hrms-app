package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	roles, err := user.RoleNames(r)
	if err != nil {
		return web.Fail(err)
	}

	isManagement := containsAny(roles, models.RoleAdmin, models.RoleHR, models.RoleManager, models.RoleFinance)

	props := inertia.Props{
		"isManagement": isManagement,
		"stats": inertia.Props{
			"totalUsers":       0,
			"totalRoles":       0,
			"activeAPIClients": 0,
		},
	}

	if isManagement {
		totalUsers, err := model.Query[models.User]().WhereEq("is_active", true).Count(r)
		if err != nil {
			return web.Fail(err)
		}

		totalRoles, err := model.Query[models.Role]().Count(r)
		if err != nil {
			return web.Fail(err)
		}

		activeClients, err := model.Query[models.APIClient]().WhereEq("is_active", true).Count(r)
		if err != nil {
			return web.Fail(err)
		}

		props["stats"] = inertia.Props{
			"totalUsers":       totalUsers,
			"totalRoles":       totalRoles,
			"activeAPIClients": activeClients,
		}
	}

	return inertia.Render("Dashboard", props)
}

func containsAny(haystack []string, targets ...string) bool {
	for _, h := range haystack {
		for _, t := range targets {
			if h == t {
				return true
			}
		}
	}

	return false
}
