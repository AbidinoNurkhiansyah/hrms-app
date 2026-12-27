package users

import (
	"context"
	"slices"

	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func keepsAdminRole(ctx context.Context, roleIDs []int64) (bool, error) {
	admin, err := model.Query[models.Role]().WhereEq("name", models.RoleAdmin).First(ctx)
	if err != nil {
		return false, err
	}

	return slices.Contains(roleIDs, admin.ID), nil
}

func guardSelfAdminRole(ctx context.Context, user *models.User, nextRoleIDs []int64) *web.Response {
	isAdmin, err := user.HasRole(ctx, models.RoleAdmin)
	if err != nil {
		return web.Fail(err)
	}
	if !isAdmin {
		return nil
	}

	keeps, err := keepsAdminRole(ctx, nextRoleIDs)
	if err != nil {
		return web.Fail(err)
	}
	if !keeps {
		return web.Invalid("role_ids", "Tidak dapat mencabut role admin dari akun sendiri.")
	}

	return nil
}

func guardLastActiveAdminUpdate(ctx context.Context, user *models.User, nextActive bool, nextRoleIDs []int64) *web.Response {
	lastAdmin, err := isLastActiveAdmin(ctx, user)
	if err != nil {
		return web.Fail(err)
	}
	if !lastAdmin {
		return nil
	}

	if !nextActive {
		return web.Invalid("is_active", "Tidak dapat menonaktifkan akun admin aktif terakhir.")
	}

	keeps, err := keepsAdminRole(ctx, nextRoleIDs)
	if err != nil {
		return web.Fail(err)
	}
	if !keeps {
		return web.Invalid("role_ids", "Tidak dapat mencabut role admin dari akun admin aktif terakhir.")
	}

	return nil
}

func isLastActiveAdmin(ctx context.Context, user *models.User) (bool, error) {
	if !user.IsActive {
		return false, nil
	}

	isAdmin, err := user.HasRole(ctx, models.RoleAdmin)
	if err != nil || !isAdmin {
		return false, err
	}

	count, err := model.Query[models.User]().
		Join("user_roles", "users.id", "=", "user_roles.user_id").
		Join("roles", "user_roles.role_id", "=", "roles.id").
		WhereEq("roles.name", models.RoleAdmin).
		WhereEq("users.is_active", true).
		WhereNull("users.deleted_at").
		Count(ctx)
	if err != nil {
		return false, err
	}

	return count <= 1, nil
}
