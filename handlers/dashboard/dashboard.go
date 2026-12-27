package dashboard

import (
	"context"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	isManagement, err := user.HasAnyRole(r, models.RoleAdmin, models.RoleHR, models.RoleManager, models.RoleFinance)
	if err != nil {
		return web.Fail(err)
	}

	stats := inertia.Props{"totalUsers": 0, "totalRoles": 0, "activeAPIClients": 0}
	if isManagement {
		stats, err = loadStats(r)
		if err != nil {
			return web.Fail(err)
		}
	}

	return inertia.Render("Dashboard", inertia.Props{
		"isManagement": isManagement,
		"stats":        stats,
	})
}

func loadStats(ctx context.Context) (inertia.Props, error) {
	totalUsers, err := models.Active[models.User]().WhereEq("is_active", true).Count(ctx)
	if err != nil {
		return nil, err
	}

	totalRoles, err := model.Query[models.Role]().Count(ctx)
	if err != nil {
		return nil, err
	}

	activeClients, err := model.Query[models.APIClient]().WhereEq("is_active", true).Count(ctx)
	if err != nil {
		return nil, err
	}

	return inertia.Props{
		"totalUsers":       totalUsers,
		"totalRoles":       totalRoles,
		"activeAPIClients": activeClients,
	}, nil
}
